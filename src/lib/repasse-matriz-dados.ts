// Acesso a dados da Matriz de Repasse (cliente com RLS; escrita exige Gestor/Administrador).
import { supabase } from "@/integrations/supabase/client";
import {
  CONFIG_PADRAO, colunasAusentes, lerLinhaBase,
  type BasesMatriz, type ConfigMatriz, type RegraRegua, type TipoBaseMatriz,
} from "./repasse-matriz";

async function lerTodos<T>(tipo: TipoBaseMatriz): Promise<T[]> {
  const out: T[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase.from("repasse_matriz_bases").select("dados").eq("tipo", tipo).range(de, de + 999);
    if (error) throw error;
    out.push(...(data ?? []).map((r) => r.dados as unknown as T));
    if (!data || data.length < 1000) break;
  }
  return out;
}

export async function getBasesMatriz(): Promise<BasesMatriz> {
  const [vendas_lances, historico_aa, historico_fipe] = await Promise.all([
    lerTodos<BasesMatriz["vendas_lances"][number]>("vendas_lances"),
    lerTodos<BasesMatriz["historico_aa"][number]>("historico_aa"),
    lerTodos<BasesMatriz["historico_fipe"][number]>("historico_fipe"),
  ]);
  return { vendas_lances, historico_aa, historico_fipe };
}

export async function getConfigMatriz(): Promise<ConfigMatriz> {
  const { data, error } = await supabase.from("repasse_matriz_config").select("configuracao").eq("id", 1).maybeSingle();
  if (error) throw error;
  return { ...CONFIG_PADRAO, ...((data?.configuracao ?? {}) as Partial<ConfigMatriz>) };
}
export async function salvarConfigMatriz(cfg: ConfigMatriz) {
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase.from("repasse_matriz_config").upsert(
    { id: 1, configuracao: cfg as never, atualizado_por: u.user?.id ?? null, atualizado_em: new Date().toISOString() },
  );
  if (error) throw new Error(error.message);
}

export async function getRegua(): Promise<RegraRegua[]> {
  const { data, error } = await supabase.from("repasse_matriz_regua").select("classe, faixa, perc_custo, teto_fipe, reducao, acoes");
  if (error) throw error;
  return (data ?? []) as unknown as RegraRegua[];
}
export async function salvarRegua(regras: RegraRegua[]) {
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase.from("repasse_matriz_regua").upsert(
    regras.map((r) => ({ ...r, atualizado_por: u.user?.id ?? null, atualizado_em: new Date().toISOString() })),
    { onConflict: "classe,faixa" },
  );
  if (error) throw new Error(error.message);
}

export async function getImportacoesMatriz() {
  const { data, error } = await supabase.from("repasse_matriz_importacoes").select("*").order("importado_em", { ascending: false }).limit(60);
  if (error) throw error;
  return data ?? [];
}

/** Lê a planilha, valida colunas e substitui somente a base indicada. */
export async function importarBaseMatriz(tipo: TipoBaseMatriz, file: File): Promise<{ registros: number; erros: string[] }> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
  const nome = wb.SheetNames[0];
  const ws = nome ? wb.Sheets[nome] : undefined;
  if (!ws) throw new Error("Planilha sem abas");
  const linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: null, raw: true });
  if (linhas.length === 0) throw new Error("Planilha vazia");
  const cabecalho = Object.keys(linhas[0] ?? {});
  const faltam = colunasAusentes(tipo, cabecalho);
  if (faltam.length) throw new Error(`Colunas não encontradas: ${faltam.join(", ")}`);
  const validos: Record<string, unknown>[] = [];
  const erros: string[] = [];
  linhas.forEach((l, i) => {
    const r = lerLinhaBase(tipo, l, i + 2);
    if (r.dados) validos.push(r.dados); else if (r.erro) erros.push(r.erro);
  });
  if (validos.length === 0) throw new Error(`Nenhuma linha válida. ${erros.slice(0, 3).join("; ")}`);
  const { error } = await supabase.rpc("repasse_matriz_importar", {
    _tipo: tipo, _arquivo: file.name, _linhas: validos as never, _erros: erros.slice(0, 500) as never, _colunas: cabecalho,
  });
  if (error) throw new Error(error.message);
  return { registros: validos.length, erros };
}
