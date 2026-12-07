// Acesso a dados do módulo REPASSE (cliente com RLS do usuário).
import { supabase } from "@/integrations/supabase/client";
import {
  calcularPreco, lerCampo, mapearLinhaEstoque, normalizarPlaca,
  type ConfigPreco, type TipoBase, type VeiculoRepasse,
} from "./repasse";
import { calcularMatriz, montarIndices, type ResultadoMatriz, type TipoBaseMatriz } from "./repasse-matriz";
import { getBasesMatriz, getConfigMatriz, getRegua } from "./repasse-matriz-dados";

export type VeiculoCompleto = VeiculoRepasse & {
  chassi_resumido: string | null; valor_custo: number | null; bases_encontradas: string[];
  alertas: unknown; pontuacao_atual: number | null; memoria_classificacao: unknown; memoria_preco: unknown;
  aprovado_por_nome: string | null; aprovado_em: string | null; anunciado_por_nome: string | null;
  atualizado_em: string; finalidade: string | null; origem: string | null; classificacao_origem: string | null;
};

export async function getNivelRepasse(): Promise<number> {
  const { data, error } = await supabase.rpc("repasse_nivel");
  if (error) throw error;
  return Number(data ?? 0);
}

export async function getVeiculosRepasse(): Promise<VeiculoCompleto[]> {
  const todos: VeiculoCompleto[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase.from("repasse_veiculos").select("*")
      .eq("ativo_no_estoque", true).order("placa").range(de, de + 999);
    if (error) throw error;
    todos.push(...((data ?? []) as unknown as VeiculoCompleto[]));
    if (!data || data.length < 1000) break;
  }
  return todos;
}

export async function getHistoricoVeiculo(id: string) {
  const [st, cl, pr, an] = await Promise.all([
    supabase.from("repasse_status_historico").select("*").eq("veiculo_id", id).order("alterado_em", { ascending: false }),
    supabase.from("repasse_classificacoes_historico").select("*").eq("veiculo_id", id).order("calculado_em", { ascending: false }),
    supabase.from("repasse_precos_historico").select("*").eq("veiculo_id", id).order("registrado_em", { ascending: false }),
    supabase.from("repasse_anuncios_historico").select("*").eq("veiculo_id", id).order("marcado_em", { ascending: false }),
  ]);
  for (const r of [st, cl, pr, an]) if (r.error) throw r.error;
  return { status: st.data ?? [], classes: cl.data ?? [], precos: pr.data ?? [], anuncios: an.data ?? [] };
}

/** Lê a planilha e envia à importação transacional do banco. */
export async function importarBase(tipo: TipoBase, file: File, referencia: string | null): Promise<string> {
  const XLSX = await import("xlsx");
  let linhas: Record<string, unknown>[] = [];
  try {
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    const nome = wb.SheetNames[0];
    const ws = nome ? wb.Sheets[nome] : undefined;
    if (!ws) throw new Error("Planilha sem abas");
    linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: null, raw: true });
    if (linhas.length === 0) throw new Error("Planilha vazia");
    const payload = linhas.map((l) => {
      const placa = lerCampo(l, ["Placa"]);
      const dados: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(l)) dados[k] = v instanceof Date ? v.toISOString() : v;
      if (tipo === "estoque") return { placa: placa == null ? null : String(placa), dados, campos: mapearLinhaEstoque(l) };
      const chassi = lerCampo(l, ["Chassi"]);
      if (chassi) dados["__chassi"] = String(chassi).trim().toUpperCase();
      return { placa: placa == null ? null : String(placa), dados };
    });
    const { data, error } = await supabase.rpc("repasse_importar", {
      _tipo: tipo, _arquivo: file.name, _referencia: (referencia ?? null) as never, _linhas: payload as never,
    });
    if (error) throw new Error(error.message);
    if (tipo === "estoque") await recalcularEstrategia();
    return String(data);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await supabase.rpc("repasse_registrar_falha", { _tipo: tipo, _arquivo: file.name, _mensagem: msg, _linhas: linhas.length });
    throw new Error(msg);
  }
}

export async function getRegrasAtivas() {
  const [c, p] = await Promise.all([
    supabase.from("repasse_regras_classificacao").select("*").eq("ativo", true).maybeSingle(),
    supabase.from("repasse_regras_preco").select("*").eq("ativo", true).maybeSingle(),
  ]);
  if (c.error) throw c.error;
  if (p.error) throw p.error;
  return { classificacao: c.data, preco: p.data };
}

/** Classe/pontuação vêm da Matriz de Repasse (mesmo cálculo da aba Matriz); o preço segue a regra de preço ativa. */
export function classificarPelaMatriz(m: ResultadoMatriz) {
  return {
    classe: m.classe, pontuacao: m.nota,
    memoria: { lances: m.lances, participacoes: m.participacoes, vendas: m.vendas, fipe: m.fipe, pendencias: m.pendencias },
    falha: m.classe ? null : (m.pendencias[0] ?? "Pendente de dados"),
  };
}

/** Aplica Matriz (classe) e regra de preço ativa a todo o estoque atual e grava histórico das mudanças. */
export async function recalcularEstrategia(): Promise<number> {
  const [{ preco }, veiculos, bases, cfgM, regua] = await Promise.all([
    getRegrasAtivas(), getVeiculosRepasse(), getBasesMatriz(), getConfigMatriz(), getRegua(),
  ]);
  const idx = montarIndices(bases);
  const carregadas: Record<TipoBaseMatriz, boolean> = {
    vendas_lances: bases.vendas_lances.length > 0,
    historico_aa: bases.historico_aa.length > 0,
    historico_fipe: bases.historico_fipe.length > 0,
  };
  const cfgP = (preco?.configuracao ?? null) as ConfigPreco | null;
  const itens = veiculos.map((v) => {
    const ve = v as VeiculoCompleto & { dados_estoque?: Record<string, unknown> | null };
    const c = classificarPelaMatriz(calcularMatriz({ ...ve, dados_estoque: ve.dados_estoque ?? null }, idx, cfgM, regua, carregadas));
    const p = calcularPreco(v, c.classe, cfgP);
    return {
      veiculo_id: v.id, regra_classificacao_id: null, classe: c.classe, pontuacao: c.pontuacao,
      memoria_classificacao: { regra: "Matriz de Repasse", indicadores: c.memoria },
      regra_preco_id: preco?.id ?? null, preco_calculado: p.preco_calculado, preco_sugerido: p.preco_sugerido,
      memoria_preco: { regra: preco ? `${preco.nome} v${preco.versao}` : null, ...p.memoria },
      falha: c.falha ?? (cfgP ? (p.falha ?? null) : null),
    };
  });
  let total = 0;
  for (let i = 0; i < itens.length; i += 300) {
    const { data, error } = await supabase.rpc("repasse_gravar_estrategia", { _itens: itens.slice(i, i + 300) as never });
    if (error) throw new Error(error.message);
    total += Number(data ?? 0);
  }
  return total;
}

export async function aprovarPreco(veiculoId: string, preco: number) {
  const { error } = await supabase.rpc("repasse_aprovar_preco", { _veiculo_id: veiculoId, _preco: preco });
  if (error) throw new Error(error.message);
}
export async function marcarAnunciado(veiculoId: string) {
  const { error } = await supabase.rpc("repasse_marcar_anunciado", { _veiculo_id: veiculoId });
  if (error) throw new Error(error.message);
}

export interface PreferenciaColunas { visiveis: string[]; ordem: string[] }
export async function getPreferencia(tela: string): Promise<PreferenciaColunas | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase.from("repasse_preferencias_usuario").select("colunas_visiveis, ordem_colunas")
    .eq("usuario_id", u.user.id).eq("tela", tela).maybeSingle();
  return data ? { visiveis: data.colunas_visiveis, ordem: data.ordem_colunas } : null;
}
export async function salvarPreferencia(tela: string, p: PreferenciaColunas | null) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  if (!p) {
    await supabase.from("repasse_preferencias_usuario").delete().eq("usuario_id", u.user.id).eq("tela", tela);
    return;
  }
  const { error } = await supabase.from("repasse_preferencias_usuario").upsert(
    { usuario_id: u.user.id, tela, colunas_visiveis: p.visiveis, ordem_colunas: p.ordem, atualizado_em: new Date().toISOString() },
    { onConflict: "usuario_id,tela" },
  );
  if (error) throw error;
}

export { normalizarPlaca };
