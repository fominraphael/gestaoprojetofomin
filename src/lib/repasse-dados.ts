// Acesso a dados do módulo REPASSE (cliente com RLS do usuário).
import { supabase } from "@/integrations/supabase/client";
import {
  arredondar500, finalidadeRepasse, lerCampo, lerParticipacoes, lerValorInicial, linhasDaMatriz, mapearLinhaEstoque,
  normalizarPlaca, terminaEm500, type TipoBase, type VeiculoRepasse,
} from "./repasse";
import { calcularMatriz, montarIndices, type ResultadoMatriz, type TipoBaseMatriz } from "./repasse-matriz";
import { getBasesMatriz, getConfigMatriz, getRegua } from "./repasse-matriz-dados";

export type VeiculoCompleto = VeiculoRepasse & {
  chassi_resumido: string | null; valor_custo: number | null; bases_encontradas: string[];
  alertas: unknown; pontuacao_atual: number | null; memoria_classificacao: unknown; memoria_preco: unknown;
  aprovado_por_nome: string | null; aprovado_em: string | null; anunciado_por_nome: string | null;
  atualizado_em: string; finalidade: string | null; origem: string | null; classificacao_origem: string | null;
  acao_origem: string | null; status_estoque: string | null; participacoes_atuais: number | null;
  participacoes_invalida: boolean; valor_anunciado_aa: number | null; fotos_qtd: number | null;
  alertas_ativos: AlertaRepasse[]; tipos_alerta: string[];
};

export interface AlertaRepasse {
  id: string; veiculo_id: string; placa: string; tipo: string; detalhe: string | null; criado_em: string;
  ciente_em: string | null; ciente_por_nome: string | null; ciente_observacao: string | null;
}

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
  const alertas: AlertaRepasse[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase.from("repasse_alertas")
      .select("id, veiculo_id, placa, tipo, detalhe, criado_em, ciente_em, ciente_por_nome, ciente_observacao")
      .eq("ativo", true).order("criado_em").range(de, de + 999);
    if (error) throw error;
    alertas.push(...((data ?? []) as AlertaRepasse[]));
    if (!data || data.length < 1000) break;
  }
  const porVeiculo = new Map<string, AlertaRepasse[]>();
  for (const a of alertas) porVeiculo.set(a.veiculo_id, [...(porVeiculo.get(a.veiculo_id) ?? []), a]);
  for (const v of todos) {
    v.alertas_ativos = porVeiculo.get(v.id) ?? [];
    v.tipos_alerta = v.alertas_ativos.map((a) => a.tipo);
  }
  return todos;
}

export async function marcarAlertaCiente(id: string, observacao: string) {
  const { error } = await supabase.rpc("repasse_alerta_ciente", { _id: id, _observacao: observacao });
  if (error) throw new Error(error.message);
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
export interface ResultadoImportacao { id: string; avisos: string[] }

export async function importarBase(tipo: TipoBase, file: File, referencia: string | null): Promise<ResultadoImportacao> {
  const XLSX = await import("xlsx");
  let linhas: Record<string, unknown>[] = [];
  const avisos: string[] = [];
  try {
    // Aceita .xlsx e exportações HTML com extensão .xls; sempre a primeira aba, sem depender do nome.
    const wb = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    const nome = wb.SheetNames[0];
    const ws = nome ? wb.Sheets[nome] : undefined;
    if (!ws) throw new Error("Planilha sem abas");
    linhas = linhasDaMatriz(XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null, raw: true }));
    if (linhas.length === 0) throw new Error("Planilha vazia ou sem coluna Placa");
    if (tipo === "estoque") {
      const fora = linhas.filter((l) => !finalidadeRepasse(l));
      if (fora.length) {
        avisos.push(`${fora.length} linha(s) ignorada(s) por finalidade diferente de REPASSE`);
        linhas = linhas.filter(finalidadeRepasse);
      }
    }
    const payload = linhas.map((l) => {
      const placa = lerCampo(l, ["Placa"]);
      const dados: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(l)) dados[k] = v instanceof Date ? v.toISOString() : v;
      if (tipo === "estoque") return { placa: placa == null ? null : String(placa), dados, campos: mapearLinhaEstoque(l) };
      const chassi = lerCampo(l, ["Chassi"]);
      if (chassi) dados["__chassi"] = String(chassi).trim().toUpperCase();
      if (tipo === "oferta" || tipo === "ativos") {
        dados["__participacoes"] = lerParticipacoes(l);
        const vi = lerValorInicial(l);
        if (tipo === "oferta" && vi != null) dados["__valor_inicial"] = String(vi);
      }
      return { placa: placa == null ? null : String(placa), dados };
    });
    const { data, error } = await supabase.rpc("repasse_importar", {
      _tipo: tipo, _arquivo: file.name, _referencia: (referencia ?? null) as never, _linhas: payload as never,
      _mensagens: avisos as never,
    });
    if (error) throw new Error(error.message);
    // Participações de Em Oferta/Ativos e Vendidos mudam a faixa da régua: recalcula em qualquer base.
    await recalcularEstrategia();
    return { id: String(data), avisos };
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

/** Tipos de falha diferenciados no resultado do reprocessamento (seção 4.4 da especificação). */
export type TipoFalha =
  | "dados_insuficientes" | "indicador_invalido" | "regra_classificacao_incompleta"
  | "regra_preco_incompleta" | "dados_preco_ausentes" | "erro_tecnico";
export const LABEL_FALHA: Record<TipoFalha, string> = {
  dados_insuficientes: "Dados insuficientes para classificação",
  indicador_invalido: "Indicador inválido ou fora das faixas",
  regra_classificacao_incompleta: "Regra de classificação incompleta",
  regra_preco_incompleta: "Régua de preço ausente/incompleta",
  dados_preco_ausentes: "Dados do veículo ausentes para o preço",
  erro_tecnico: "Erro técnico de processamento",
};

export interface FalhaPlaca { placa: string; tipo: TipoFalha; detalhe: string }
export interface ResumoReprocessamento {
  iniciado_em: string; concluido_em: string; regras: string; total: number;
  completas: number; redistribuidas: number; nao_calculadas: number; classes_alteradas: number;
  precos_gerados: number; precos_atualizados: number; aprovados_preservados: number; precos_nao_calculados: number;
  falhas: FalhaPlaca[]; status: "concluido" | "concluido_com_erros";
}

const REGRA_NOME = "Matriz de Repasse + Régua de Leilões";

function tipoFalhaClassificacao(m: ResultadoMatriz): TipoFalha {
  const ps = m.pendencias.join(" ");
  if (/não definida|não importada/.test(ps)) return "regra_classificacao_incompleta";
  if (/fora das faixas/.test(ps)) return "indicador_invalido";
  return "dados_insuficientes";
}

/** Memória legível da classificação, gravada junto ao veículo. */
export function memoriaClassificacao(m: ResultadoMatriz, calculadoEm: string) {
  const ind = (campo: string, i: ResultadoMatriz["lances"], peso: number) => ({ campo, valor: i.valor, pontos: i.pontos, peso, pendencia: i.pendencia });
  return {
    regra: REGRA_NOME, calculado_em: calculadoEm, situacao: m.situacao,
    pontuacao_base: m.nota_base, fator: m.fator, pontuacao_final: m.nota, classe: m.classe,
    indicador_ausente: m.situacao === "REDISTRIBUIDA" ? "% FIPE na venda" : null,
    motivo_ausencia: m.situacao === "REDISTRIBUIDA" ? m.fipe.pendencia : null,
    pendencias: m.pendencias,
    indicadores: [
      ind("Média de lances", m.lances, 30), ind("Média de participações", m.participacoes, 30),
      ind("Quantidade vendida", m.vendas, 15), ind("% FIPE na venda", m.fipe, 25),
    ],
  };
}

/**
 * Reprocessa todo o estoque atual (independe de filtros da tela): primeiro a classificação da Matriz,
 * depois o preço inicial da Régua com a classe recém-calculada, arredondado para final R$ 500.
 * Preço aprovado e anúncio nunca são tocados (o banco preserva situação aprovada e À anunciar).
 */
export async function recalcularEstrategia(): Promise<ResumoReprocessamento> {
  const iniciado_em = new Date().toISOString();
  const [veiculos, bases, cfgM, regua] = await Promise.all([getVeiculosRepasse(), getBasesMatriz(), getConfigMatriz(), getRegua()]);
  const idx = montarIndices(bases);
  const carregadas: Record<TipoBaseMatriz, boolean> = {
    vendas_lances: bases.vendas_lances.length > 0,
    historico_aa: bases.historico_aa.length > 0,
    historico_fipe: bases.historico_fipe.length > 0,
  };
  const r: ResumoReprocessamento = {
    iniciado_em, concluido_em: iniciado_em, regras: REGRA_NOME, total: veiculos.length,
    completas: 0, redistribuidas: 0, nao_calculadas: 0, classes_alteradas: 0,
    precos_gerados: 0, precos_atualizados: 0, aprovados_preservados: 0, precos_nao_calculados: 0,
    falhas: [], status: "concluido",
  };
  const itens = veiculos.map((v) => {
    const ve = v as VeiculoCompleto & { dados_estoque?: Record<string, unknown> | null };
    let falha: FalhaPlaca | null = null;
    try {
      const m = calcularMatriz({ ...ve, dados_estoque: ve.dados_estoque ?? null }, idx, cfgM, regua, carregadas);
      if (m.situacao === "COMPLETA") r.completas++; else if (m.situacao === "REDISTRIBUIDA") r.redistribuidas++; else r.nao_calculadas++;
      if (m.classe !== v.classificacao_atual) r.classes_alteradas++;
      const preco = m.preco_sugerido != null ? arredondar500(m.preco_sugerido) : null;
      if (!m.classe) falha = { placa: v.placa, tipo: tipoFalhaClassificacao(m), detalhe: m.pendencias.join("; ") || "Pendente de dados" };
      else if (preco == null) {
        const pend = m.pendencias_preco.join("; ");
        falha = { placa: v.placa, tipo: /não definid/.test(pend) ? "regra_preco_incompleta" : "dados_preco_ausentes", detalhe: pend || "Preço não calculado" };
      }
      if (preco == null) r.precos_nao_calculados++;
      else if (v.preco_sugerido_atual == null) r.precos_gerados++;
      else if (v.preco_sugerido_atual !== preco) r.precos_atualizados++;
      if (v.preco_aprovado_atual != null) r.aprovados_preservados++;
      if (falha) r.falhas.push(falha);
      return {
        veiculo_id: v.id, regra_classificacao_id: null, classe: m.classe, pontuacao: m.nota,
        memoria_classificacao: memoriaClassificacao(m, iniciado_em),
        regra_preco_id: null, preco_calculado: m.preco_calculado, preco_sugerido: preco,
        memoria_preco: {
          regra: "Régua de Leilões", classe: m.classe, faixa_participacoes: m.faixa, participacoes_atuais: m.participacoes_atuais,
          perc_custo: m.regra?.perc_custo ?? null, teto_fipe_perc: m.regra?.teto_fipe ?? null,
          preco_custo: m.preco_calculado, teto_fipe: m.teto, menor_valor: m.preco_sugerido,
          arredondamento: "múltiplo de 1.000 + 500", preco_sugerido: preco, pendencias: m.pendencias_preco, alertas: m.alertas,
        },
        falha: falha ? `${LABEL_FALHA[falha.tipo]}: ${falha.detalhe}` : null,
        tipo_falha: falha?.tipo ?? null,
      };
    } catch (e) {
      r.nao_calculadas++; r.precos_nao_calculados++;
      falha = { placa: v.placa, tipo: "erro_tecnico", detalhe: e instanceof Error ? e.message : String(e) };
      r.falhas.push(falha);
      return null;
    }
  }).filter((x): x is NonNullable<typeof x> => x != null);
  for (let i = 0; i < itens.length; i += 300) {
    const { error } = await supabase.rpc("repasse_gravar_estrategia", { _itens: itens.slice(i, i + 300) as never, _limpar: i === 0 } as never);
    if (error) throw new Error(error.message);
  }
  r.concluido_em = new Date().toISOString();
  r.status = r.falhas.length ? "concluido_com_erros" : "concluido";
  return r;
}

export async function aprovarPreco(veiculoId: string, preco: number) {
  const { error } = await supabase.rpc("repasse_aprovar_preco", { _veiculo_id: veiculoId, _preco: preco });
  if (error) throw new Error(error.message);
}

export interface ItemLote { id: string; placa: string; preco: number | null }
export interface RecusaLote { placa: string; motivo: string }

/** Validação linha a linha antes de enviar (o banco revalida). */
export function validarItemLote(i: ItemLote): string | null {
  if (i.preco == null) return "Sem valor sugerido ou informado";
  if (!terminaEm500(i.preco)) return "O preço deve terminar em R$ 500,00";
  return null;
}

/** Aprova as linhas válidas e devolve as recusadas com o motivo. */
export async function aprovarLote(itens: ItemLote[]): Promise<{ aprovados: number; recusados: RecusaLote[] }> {
  const recusados: RecusaLote[] = [];
  let aprovados = 0;
  const validos: ItemLote[] = [];
  for (const i of itens) {
    const motivo = validarItemLote(i);
    if (motivo) recusados.push({ placa: i.placa, motivo }); else validos.push(i);
  }
  // Envia em paralelo (6 por vez) com limite de tempo por veículo, para não ficar carregando indefinidamente.
  // Cada aprovação é independente: as já gravadas continuam válidas e reenviar só regrava o mesmo preço.
  const LIMITE_MS = 30000;
  let idx = 0;
  const trabalhador = async () => {
    while (idx < validos.length) {
      const i = validos[idx++] as ItemLote;
      try {
        await Promise.race([
          aprovarPreco(i.id, i.preco as number),
          new Promise((_r, rej) => setTimeout(() => rej(new Error("Sem resposta do servidor em 30s — confira o status antes de reenviar")), LIMITE_MS)),
        ]);
        aprovados++;
      } catch (e) { recusados.push({ placa: i.placa, motivo: e instanceof Error ? e.message : String(e) }); }
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, validos.length) }, trabalhador));
  return { aprovados, recusados };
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

// ---------------- Observações por veículo (histórico único por veículo, sem edição) ----------------

export interface ObservacaoRepasse { id: string; texto: string; usuario_nome: string | null; criado_em: string }

export async function getObservacoes(veiculoId: string): Promise<ObservacaoRepasse[]> {
  const { data, error } = await supabase.from("repasse_observacoes").select("id, texto, usuario_nome, criado_em")
    .eq("veiculo_id", veiculoId).order("criado_em", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}
export async function adicionarObservacao(veiculoId: string, texto: string) {
  const t = texto.trim();
  if (!t) throw new Error("Digite a observação");
  const { error } = await supabase.rpc("repasse_observacao_adicionar", { _veiculo_id: veiculoId, _texto: t });
  if (error) throw new Error(error.message);
}
export async function excluirObservacao(id: string) {
  const { error } = await supabase.rpc("repasse_observacao_excluir", { _id: id });
  if (error) throw new Error(error.message);
}

// ---------------- Exclusão de uma importação específica ----------------

export interface ResultadoExclusao { tipo: TipoBase; era_vigente: boolean; veiculos_removidos: number }

/**
 * Exclui só a importação escolhida. Se ela era a vigente do seu tipo, o banco reconstrói a visão
 * com a importação anterior que permanece; para Estoque, as linhas dessa anterior são remapeadas aqui
 * (mesmo de-para da importação). Status AA é recalculado com a regra de exclusão (sem base = vazio)
 * e a estratégia é recalculada em seguida.
 */
export async function excluirImportacao(id: string): Promise<ResultadoExclusao> {
  const { data: imp, error: e1 } = await supabase.from("repasse_importacoes").select("id, tipo_base, iniciado_em").eq("id", id).maybeSingle();
  if (e1) throw new Error(e1.message);
  if (!imp) throw new Error("Importação não encontrada");
  let linhas: { placa: string | null; dados: unknown; campos: unknown }[] = [];
  if (imp.tipo_base === "estoque") {
    const { data: vig, error: e2 } = await supabase.from("repasse_importacoes").select("id")
      .eq("tipo_base", "estoque").in("status_processamento", ["processado", "processado_com_alertas"])
      .order("iniciado_em", { ascending: false }).limit(2);
    if (e2) throw new Error(e2.message);
    const anterior = vig?.[0]?.id === id ? vig?.[1]?.id : undefined;
    if (anterior) {
      for (let de = 0; ; de += 1000) {
        const { data, error } = await supabase.from("repasse_importacao_registros")
          .select("placa_normalizada, dados_originais").eq("importacao_id", anterior).eq("registro_valido", true)
          .order("id").range(de, de + 999);
        if (error) throw new Error(error.message);
        for (const r of data ?? []) {
          const dados = (r.dados_originais ?? {}) as Record<string, unknown>;
          linhas.push({ placa: r.placa_normalizada, dados, campos: mapearLinhaEstoque(dados) });
        }
        if (!data || data.length < 1000) break;
      }
      if (linhas.length === 0) throw new Error("A importação de estoque anterior não tem registros válidos para reconstruir a visão");
    }
  }
  const { data, error } = await supabase.rpc("repasse_excluir_importacao", { _imp: id, _linhas_estoque: linhas as never });
  if (error) throw new Error(error.message);
  await recalcularEstrategia();
  const r = (data ?? {}) as { era_vigente?: boolean; veiculos_removidos?: number };
  linhas = [];
  return { tipo: imp.tipo_base as TipoBase, era_vigente: !!r.era_vigente, veiculos_removidos: Number(r.veiculos_removidos ?? 0) };
}

export { normalizarPlaca };
