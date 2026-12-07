// Acesso a dados da Matriz de Repasse (cliente com RLS; escrita exige Gestor/Administrador).
import { supabase } from "@/integrations/supabase/client";
import {
  ABA_BASE, CONFIG_PADRAO, validarLimites, chaveDuplicidade, colunasAusentes, lerLinhaBase,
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
  const salva = (data?.configuracao ?? {}) as Partial<ConfigMatriz>;
  return { ...CONFIG_PADRAO, ...salva, limites_classes: { ...CONFIG_PADRAO.limites_classes, ...(salva.limites_classes ?? {}) } };
}
export async function salvarConfigMatriz(cfg: ConfigMatriz) {
  const erro = validarLimites(cfg.limites_classes);
  if (erro) throw new Error(erro);
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase.from("repasse_matriz_config").upsert(
    { id: 1, configuracao: cfg as never, atualizado_por: u.user?.id ?? null, atualizado_em: new Date().toISOString() },
  );
  if (error) throw new Error(error.message);
  await gravarClassificacaoNoEstoque();
}

/** Grava no Estoque REPASSE a classe calculada pela Matriz (import dinâmico evita ciclo de módulos). */
async function gravarClassificacaoNoEstoque() {
  const { recalcularEstrategia } = await import("./repasse-dados");
  await recalcularEstrategia();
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

export interface ResultadoImportacaoMatriz {
  registros: number; erros: string[]; duplicados: number; aba: string;
  periodo: { de: string; ate: string } | null;
}

/** Lê a planilha (aba de referência), valida colunas e tipos e substitui somente a base indicada. */
export async function importarBaseMatriz(tipo: TipoBaseMatriz, file: File): Promise<ResultadoImportacaoMatriz> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
  const preferida = wb.SheetNames.find((n) => n.trim().toLowerCase() === ABA_BASE[tipo].toLowerCase());
  const nome = preferida ?? wb.SheetNames[0];
  const ws = nome ? wb.Sheets[nome] : undefined;
  if (!ws || !nome) throw new Error("Planilha sem abas");
  // raw: true mantém números/datas; códigos FIPE em texto preservam zeros à esquerda.
  const linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: null, raw: true });
  if (linhas.length === 0) throw new Error(`Aba "${nome}" vazia`);
  const cabecalho = Object.keys(linhas[0] ?? {});
  const faltam = colunasAusentes(tipo, cabecalho);
  if (faltam.length) throw new Error(`Aba "${nome}": colunas não encontradas: ${faltam.join(", ")}`);
  const validos: Record<string, unknown>[] = [];
  const erros: string[] = [];
  const vistos = new Map<string, number>();
  let duplicados = 0;
  linhas.forEach((l, i) => {
    const r = lerLinhaBase(tipo, l, i + 2);
    if (!r.dados) { if (r.erro) erros.push(r.erro); return; }
    const k = chaveDuplicidade(tipo, r.dados);
    const antes = k ? vistos.get(k) : undefined;
    if (k && antes != null) {
      duplicados++;
      if (tipo === "vendas_lances") {
        // Mantém as duas linhas: o cálculo sinaliza o modelo como pendente, sem somar nem tirar média.
        erros.push(`Linha ${i + 2}: modelo "${String(r.dados["modelo"])}" duplicado (linha ${antes}); corrigir ou mapear`);
        validos.push(r.dados);
      } else erros.push(`Linha ${i + 2}: registro duplicado da linha ${antes}; ignorado para evitar contagem dupla`);
      return;
    }
    if (k) vistos.set(k, i + 2);
    validos.push(r.dados);
  });
  if (validos.length === 0) throw new Error(`Nenhuma linha válida. ${erros.slice(0, 3).join("; ")}`);
  const datas = validos.map((d) => d["data"]).filter((d): d is string => typeof d === "string").sort();
  const periodo = datas.length ? { de: datas[0] as string, ate: datas[datas.length - 1] as string } : null;
  const { error } = await supabase.rpc("repasse_matriz_importar", {
    _tipo: tipo, _arquivo: file.name, _linhas: validos as never, _erros: erros.slice(0, 500) as never, _colunas: cabecalho,
  });
  if (error) throw new Error(error.message);
  await gravarClassificacaoNoEstoque();
  return { registros: validos.length, erros, duplicados, aba: nome, periodo };
}
