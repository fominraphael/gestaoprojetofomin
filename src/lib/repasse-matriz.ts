// Matriz de Repasse e Régua de Leilões — cálculo puro (sem acesso a dados).
// Regras definidas na especificação; pontos e faixas ficam em configuração editável.
import { lerCampo, normalizarCabecalho, parseNumero, type Classe } from "./repasse";

export type TipoBaseMatriz = "vendas_lances" | "historico_aa" | "historico_fipe";
export const BASES_MATRIZ: { id: TipoBaseMatriz; label: string; colunas: string }[] = [
  { id: "vendas_lances", label: "Vendas e Lances", colunas: "Modelo, Vendas Totais, Média Lances" },
  { id: "historico_aa", label: "Histórico de vendas AA (Vendidos Base)", colunas: "Veículos, Data Venda, Qtde Avaliações, Placa, Avaliação" },
  { id: "historico_fipe", label: "Histórico de vendas com FIPE (% FIPE)", colunas: "Código Fipe, Ano Modelo, Km, Data da Venda, % FIPE" },
];
/** Aba preferida de cada arquivo; se não existir, usa a primeira. */
export const ABA_BASE: Record<TipoBaseMatriz, string> = { vendas_lances: "Export", historico_aa: "Vendas", historico_fipe: "Export" };
/** Janela móvel (dias corridos) aplicada internamente a Vendidos Base e % FIPE. Vendas e Lances já vem consolidada. */
export const JANELA_DIAS = 45;

/**
 * Faixa de pontuação: valor > min (exclusivo) e valor <= max (inclusivo); null = sem limite.
 * Convenção explícita: "Acima de X" = estritamente maior que X; o valor exato do limite fica na faixa de baixo.
 */
export interface FaixaPontos { min: number | null; max: number | null; pontos: number }
export type Estatistica = "media" | "mediana";
export interface ConfigMatriz {
  lances: FaixaPontos[];
  participacoes: FaixaPontos[];
  vendas: FaixaPontos[];
  fipe: FaixaPontos[];
  /** Estatística do %FIPE histórico: pendente de decisão (null) até o usuário definir. */
  estatistica_fipe: Estatistica | null;
  /** Coluna da planilha de estoque com as participações atuais do veículo: pendente (null). */
  campo_participacoes: string | null;
  /** Pontuação mínima de cada classe (nota >= limite). D é o piso; abaixo de C cai em D. */
  limites_classes: LimitesClasses;
}
export interface LimitesClasses { A: number; B: number; C: number }
export const LIMITES_PADRAO: LimitesClasses = { A: 80, B: 70, C: 55 };
/** Retorna mensagem de erro ou null; exige A > B > C >= 0. */
export function validarLimites(l: LimitesClasses): string | null {
  if (![l.A, l.B, l.C].every((x) => Number.isFinite(x) && x >= 0)) return "Informe pontuações válidas (números ≥ 0).";
  if (!(l.A > l.B && l.B > l.C)) return "A pontuação mínima deve ser decrescente: A > B > C.";
  return null;
}
export type ChaveIndicador = "lances" | "participacoes" | "vendas" | "fipe";
export const CHAVES_INDICADOR: ChaveIndicador[] = ["lances", "participacoes", "vendas", "fipe"];

/** Regras sugeridas pela área comercial (documento "Regras Editáveis da Matriz de Repasse"). */
export const REGRAS_SUGERIDAS: Record<ChaveIndicador, FaixaPontos[]> = {
  // Média de lances arredondada para cima antes de pontuar (2,3 → 3).
  lances: [
    { min: 3, max: null, pontos: 30 }, { min: 2, max: 3, pontos: 22.5 },
    { min: 1, max: 2, pontos: 15 }, { min: 0, max: 1, pontos: 7.5 },
  ],
  participacoes: [
    { min: null, max: 1, pontos: 30 }, { min: 1, max: 3, pontos: 22.5 },
    { min: 3, max: 5, pontos: 15 }, { min: 5, max: null, pontos: 7.5 },
  ],
  vendas: [
    { min: 20, max: null, pontos: 15 }, { min: 15, max: 20, pontos: 12.5 }, { min: 10, max: 15, pontos: 10 },
    { min: 5, max: 10, pontos: 7.5 }, { min: null, max: 5, pontos: 5 },
  ],
  fipe: [
    { min: 80, max: null, pontos: 25 }, { min: 75, max: 80, pontos: 20 }, { min: 70, max: 75, pontos: 15 },
    { min: 65, max: 70, pontos: 10 }, { min: null, max: 65, pontos: 5 },
  ],
};

export const CONFIG_PADRAO: ConfigMatriz = { ...REGRAS_SUGERIDAS, estatistica_fipe: null, campo_participacoes: null, limites_classes: LIMITES_PADRAO };

export function descreverFaixa(f: FaixaPontos): string {
  const n = (x: number) => x.toLocaleString("pt-BR");
  if (f.min == null && f.max == null) return "Qualquer valor";
  if (f.min == null) return `Até ${n(f.max as number)}`;
  if (f.max == null) return `Acima de ${n(f.min)}`;
  return `Acima de ${n(f.min)} até ${n(f.max)}`;
}

export interface DiferencaIndicador { chave: ChaveIndicador; status: "criar" | "alterar" | "igual"; antes: FaixaPontos[]; depois: FaixaPontos[] }
const igual = (a: FaixaPontos[], b: FaixaPontos[]) => JSON.stringify(a) === JSON.stringify(b);
export function diferencasSugeridas(atual: ConfigMatriz): DiferencaIndicador[] {
  return CHAVES_INDICADOR.map((chave) => {
    const antes = atual[chave] ?? [];
    const depois = REGRAS_SUGERIDAS[chave];
    return { chave, antes, depois, status: antes.length === 0 ? "criar" : igual(antes, depois) ? "igual" : "alterar" };
  });
}

export const MAXIMOS = { lances: 30, participacoes: 30, vendas: 15, fipe: 25 } as const;

export const FAIXAS_PARTICIPACAO = ["0-5", "6-10", "11-15", "16-20", "21+"] as const;
export type FaixaParticipacao = (typeof FAIXAS_PARTICIPACAO)[number];
export const LABEL_FAIXA: Record<FaixaParticipacao, string> = {
  "0-5": "0 a 5", "6-10": "6 a 10", "11-15": "11 a 15", "16-20": "16 a 20", "21+": "Acima de 20",
};

export const ACOES = [
  { id: "revisao_fotos_laudo", label: "Revisão de fotos e laudo" },
  { id: "revisao_finalidade", label: "Revisão de finalidade" },
  { id: "fomento_lojistas", label: "Fomento com lojistas" },
  { id: "pacote_carros_novos", label: "Pacote com carros novos de estoque" },
] as const;
export type AcaoId = (typeof ACOES)[number]["id"];

export interface RegraRegua {
  classe: Classe; faixa: FaixaParticipacao;
  perc_custo: number | null; teto_fipe: number | null; reducao: number | null; acoes: string[];
}

// ---------- normalização ----------
export function normalizarModelo(m: unknown): string | null {
  const s = m == null ? "" : String(m).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
  return s || null;
}
export function normalizarCodigoFipe(c: unknown): string | null {
  const s = c == null ? "" : String(c).replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  return s || null;
}
/** Último ano de 4 dígitos (ex.: "2022/2023" → 2023). */
export function normalizarAno(a: unknown): number | null {
  const anos = String(a ?? "").match(/\d{4}/g);
  return anos ? Number(anos[anos.length - 1]) : null;
}
/** Faixa de 15.000 km: 0–15.000 = 0; 15.001–30.000 = 1; ... */
export function faixaKm(km: number | null): number | null {
  if (km == null || !Number.isFinite(km) || km < 0) return null;
  return km <= 15000 ? 0 : Math.ceil(km / 15000) - 1;
}
export function rotuloFaixaKm(i: number): string {
  const ini = i === 0 ? 0 : i * 15000 + 1;
  return `${ini.toLocaleString("pt-BR")}–${((i + 1) * 15000).toLocaleString("pt-BR")} km`;
}
/** %FIPE aceito como fração (0,82) ou percentual (82). */
export function normalizarPercentual(v: number | null): number | null {
  if (v == null) return null;
  return Math.abs(v) <= 1.5 ? v * 100 : v;
}

export function pontuar(valor: number | null, faixas: readonly FaixaPontos[]): number | null {
  if (valor == null || !Number.isFinite(valor)) return null;
  const f = faixas.find((x) => (x.min == null || valor > x.min) && (x.max == null || valor <= x.max));
  return f ? f.pontos : null;
}

export function classeDaNota(nota: number, limites: LimitesClasses = LIMITES_PADRAO): Classe {
  if (nota >= limites.A) return "A";
  if (nota >= limites.B) return "B";
  if (nota >= limites.C) return "C";
  return "D";
}

export function faixaParticipacao(n: number | null): FaixaParticipacao | null {
  if (n == null || !Number.isFinite(n) || n < 0) return null;
  if (n <= 5) return "0-5";
  if (n <= 10) return "6-10";
  if (n <= 15) return "11-15";
  if (n <= 20) return "16-20";
  return "21+";
}

// ---------- leitura das planilhas ----------
export interface LinhaLida { dados: Record<string, unknown> | null; erro: string | null }

const COLUNAS_BASE: Record<TipoBaseMatriz, { campo: string; nomes: string[] }[]> = {
  vendas_lances: [
    { campo: "modelo", nomes: ["Modelo"] },
    { campo: "vendas", nomes: ["Vendas Totais"] },
    { campo: "lances", nomes: ["Média Lances", "Media Lances"] },
  ],
  historico_aa: [
    { campo: "modelo", nomes: ["Veículos", "Veiculos", "Veículo", "Modelo"] },
    { campo: "data", nomes: ["Data Venda", "Data da Venda"] },
    { campo: "qtd", nomes: ["Qtde Avaliações", "Qtde Avaliacoes", "Qtd Avaliações", "Qtd Avaliacoes", "Quantidade Avaliações"] },
  ],
  historico_fipe: [
    { campo: "codigo", nomes: ["Código FIPE", "Codigo FIPE", "Cod FIPE", "Cód FIPE"] },
    { campo: "ano", nomes: ["Ano Modelo", "Ano/Mod", "Ano/Modelo"] },
    { campo: "km", nomes: ["Km", "Quilometragem", "KM Atual"] },
    { campo: "data", nomes: ["Data da Venda", "Data Venda"] },
    { campo: "perc", nomes: ["%FIPE", "% FIPE", "Perc FIPE", "Percentual FIPE"] },
  ],
};
/** Colunas opcionais guardadas só para auditoria/rastreabilidade. */
const COLUNAS_AUDITORIA: Partial<Record<TipoBaseMatriz, { campo: string; nomes: string[] }[]>> = {
  historico_aa: [{ campo: "placa", nomes: ["Placa"] }, { campo: "avaliacao", nomes: ["Avaliação", "Avaliacao"] }],
  historico_fipe: [
    { campo: "modelo", nomes: ["Modelo"] }, { campo: "placa", nomes: ["Placa"] }, { campo: "finalidade", nomes: ["Finalidade"] },
    { campo: "valor_venda", nomes: ["Valor da Venda"] }, { campo: "valor_fipe", nomes: ["Valor Fipe"] },
  ],
};

const pad = (n: number) => String(n).padStart(2, "0");
/** Converte para "AAAA-MM-DDTHH:MM:SS" no horário local da planilha (São Paulo). Aceita Date, serial Excel ou "dd/mm/aaaa hh:mm:ss". */
export function parseDataVenda(v: unknown): string | null {
  if (v == null || v === "") return null;
  let d: Date | null = null;
  if (v instanceof Date) d = v;
  else if (typeof v === "number" && Number.isFinite(v)) {
    const ms = Math.round((v - 25569) * 86400000); // serial Excel → UTC "ingênuo"
    const u = new Date(ms);
    return `${u.getUTCFullYear()}-${pad(u.getUTCMonth() + 1)}-${pad(u.getUTCDate())}T${pad(u.getUTCHours())}:${pad(u.getUTCMinutes())}:${pad(u.getUTCSeconds())}`;
  } else {
    const m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
    if (m) {
      const [, dd, mm, aa, hh = "0", mi = "0", ss = "0"] = m;
      const mes = Number(mm), dia = Number(dd);
      if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return null;
      return `${aa}-${pad(mes)}-${pad(dia)}T${pad(Number(hh))}:${pad(Number(mi))}:${pad(Number(ss))}`;
    }
    const iso = String(v).trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}T${iso[4] ?? "00"}:${iso[5] ?? "00"}:${iso[6] ?? "00"}`;
    return null;
  }
  if (!d || Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** Data/hora atual em America/Sao_Paulo no mesmo formato das datas de venda. */
export function agoraSaoPaulo(agora: Date = new Date()): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(agora).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}
/** Início da janela: referência menos N dias corridos (mesma hora). */
export function inicioJanela(fim: string, dias = JANELA_DIAS): string {
  const d = new Date(`${fim}Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 19);
}

/** Retorna as colunas obrigatórias ausentes no cabeçalho. */
export function colunasAusentes(tipo: TipoBaseMatriz, cabecalho: readonly string[]): string[] {
  const norm = new Set(cabecalho.map(normalizarCabecalho));
  return COLUNAS_BASE[tipo].filter((c) => !c.nomes.some((n) => norm.has(normalizarCabecalho(n)))).map((c) => c.nomes[0] ?? c.campo);
}

export function lerLinhaBase(tipo: TipoBaseMatriz, l: Record<string, unknown>, nLinha: number): LinhaLida {
  const v = (campo: string) => lerCampo(l, COLUNAS_BASE[tipo].find((c) => c.campo === campo)?.nomes ?? []);
  const aud: Record<string, unknown> = {};
  for (const c of COLUNAS_AUDITORIA[tipo] ?? []) {
    const x = lerCampo(l, c.nomes);
    if (x != null && x !== "") aud[c.campo] = x instanceof Date ? parseDataVenda(x) : x;
  }
  if (tipo === "historico_fipe") {
    // Código FIPE lido como texto: preserva zeros à esquerda.
    const codigo = normalizarCodigoFipe(v("codigo"));
    const ano = normalizarAno(v("ano"));
    const km = parseNumero(v("km"));
    const perc = normalizarPercentual(parseNumero(v("perc")));
    const data = parseDataVenda(v("data"));
    if (!codigo || ano == null || km == null || perc == null) return { dados: null, erro: `Linha ${nLinha}: código FIPE, ano, km ou % FIPE inválido` };
    if (!data) return { dados: null, erro: `Linha ${nLinha}: Data da Venda inválida` };
    return { dados: { codigo, ano, km, perc, data, ...aud }, erro: null };
  }
  const modelo = normalizarModelo(v("modelo"));
  if (!modelo) return { dados: null, erro: `Linha ${nLinha}: modelo vazio` };
  if (tipo === "vendas_lances") {
    const vendas = parseNumero(v("vendas"));
    const lances = parseNumero(v("lances"));
    if (vendas == null || lances == null) return { dados: null, erro: `Linha ${nLinha}: Vendas Totais ou Média Lances inválido` };
    return { dados: { modelo, vendas, lances }, erro: null };
  }
  // Vazio não vira zero: a linha é sinalizada e fica fora da média.
  const qtd = parseNumero(v("qtd"));
  if (qtd == null) return { dados: null, erro: `Linha ${nLinha}: Qtde Avaliações vazia ou inválida` };
  const data = parseDataVenda(v("data"));
  if (!data) return { dados: null, erro: `Linha ${nLinha}: Data Venda inválida` };
  return { dados: { modelo, qtd, data, ...aud }, erro: null };
}

/** Chave de duplicidade por base (null = sem como identificar duplicidade). */
export function chaveDuplicidade(tipo: TipoBaseMatriz, d: Record<string, unknown>): string | null {
  if (tipo === "vendas_lances") return String(d["modelo"]);
  const placa = d["placa"] == null ? "" : String(d["placa"]).toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (tipo === "historico_aa") return placa || d["avaliacao"] != null ? `${placa}|${String(d["avaliacao"] ?? "")}|${String(d["data"])}` : null;
  return placa ? `${placa}|${String(d["data"])}` : null;
}

// ---------- índices agregados ----------
export interface BasesMatriz {
  vendas_lances: { modelo: string; vendas: number; lances: number }[];
  historico_aa: { modelo: string; qtd: number; data?: string | null }[];
  historico_fipe: { codigo: string; ano: number; km: number; perc: number; data?: string | null; finalidade?: string }[];
}
export interface CoberturaBase { total: number; considerados: number; semData: number; futuros: number; maisAntiga: string | null; maisRecente: string | null }
export interface JanelaMatriz { inicio: string; fim: string; historico_aa: CoberturaBase; historico_fipe: CoberturaBase }
export interface IndicesMatriz {
  vendasLances: Map<string, { vendas: number; lances: number }>;
  /** Modelos repetidos em Vendas e Lances: ficam pendentes de correção, sem somar nem tirar média. */
  modelosDuplicados: Set<string>;
  participacoesModelo: Map<string, { media: number; n: number }>;
  fipe: Map<string, number[]>;
  /** Fallback sem faixa de km: código FIPE + ano. */
  fipeAno: Map<string, number[]>;
  janela: JanelaMatriz;
  /** Famílias de Vendas e Lances (ex.: "COROLLA CROSS"), da mais longa para a mais curta. */
  familias: string[];
}

/**
 * Vendas e Lances traz o modelo por família ("COROLLA"); o estoque e o Vendidos Base trazem a versão completa
 * ("COROLLA XEI 2.0 FLEX 16V AUT."). Casa pela família mais longa que inicia o nome, em fronteira de palavra.
 */
export function familiaModelo(m: unknown, familias: readonly string[]): string | null {
  const n = normalizarModelo(m);
  if (!n) return null;
  return familias.find((f) => n === f || n.startsWith(f + " ")) ?? n;
}

export const chaveFipe = (codigo: string, ano: number, fk: number) => `${codigo}|${ano}|${fk}`;

/** Filtra pela data de venda: início < data ≤ fim. Registros sem data ficam fora (base antiga, reimportar). */
function filtrarJanela<T extends { data?: string | null }>(rows: readonly T[], inicio: string, fim: string): { dentro: T[]; cob: CoberturaBase } {
  const cob: CoberturaBase = { total: rows.length, considerados: 0, semData: 0, futuros: 0, maisAntiga: null, maisRecente: null };
  const dentro: T[] = [];
  for (const r of rows) {
    const d = r.data;
    if (!d) { cob.semData++; continue; }
    if (!cob.maisAntiga || d < cob.maisAntiga) cob.maisAntiga = d;
    if (!cob.maisRecente || d > cob.maisRecente) cob.maisRecente = d;
    if (d > fim) { cob.futuros++; continue; }
    if (d > inicio) dentro.push(r);
  }
  cob.considerados = dentro.length;
  return { dentro, cob };
}

export function montarIndices(b: BasesMatriz, referencia: string = agoraSaoPaulo()): IndicesMatriz {
  const fim = referencia;
  const inicio = inicioJanela(fim);
  // Vendas e Lances: já consolidada em 45 dias na origem; usada como está.
  const vendasLances = new Map<string, { vendas: number; lances: number }>();
  const modelosDuplicados = new Set<string>();
  for (const r of b.vendas_lances) {
    if (vendasLances.has(r.modelo)) modelosDuplicados.add(r.modelo);
    else vendasLances.set(r.modelo, { vendas: r.vendas, lances: r.lances });
  }
  const familias = [...new Set([...vendasLances.keys()].map((k) => normalizarModelo(k)).filter((k): k is string => !!k))]
    .sort((a, b) => b.length - a.length);
  const aaF = filtrarJanela(b.historico_aa, inicio, fim);
  const aa = new Map<string, { s: number; n: number }>();
  for (const r of aaF.dentro) {
    const fam = familiaModelo(r.modelo, familias);
    if (!fam) continue;
    const a = aa.get(fam) ?? { s: 0, n: 0 };
    a.s += r.qtd; a.n += 1; aa.set(fam, a);
  }
  const participacoesModelo = new Map([...aa].map(([k, a]) => [k, { media: a.s / a.n, n: a.n }]));
  const fpF = filtrarJanela(b.historico_fipe, inicio, fim);
  const fipe = new Map<string, number[]>();
  const fipeAno = new Map<string, number[]>();
  for (const r of fpF.dentro) {
    const fk = faixaKm(r.km);
    if (fk == null) continue;
    const k = chaveFipe(r.codigo, r.ano, fk);
    const l = fipe.get(k) ?? [];
    l.push(r.perc); fipe.set(k, l);
    const ka = `${r.codigo}|${r.ano}`;
    const la = fipeAno.get(ka) ?? [];
    la.push(r.perc); fipeAno.set(ka, la);
  }
  return { vendasLances, modelosDuplicados, participacoesModelo, fipe, fipeAno, familias, janela: { inicio, fim, historico_aa: aaF.cob, historico_fipe: fpF.cob } };
}

export function estatistica(valores: readonly number[], tipo: Estatistica): number | null {
  if (valores.length === 0) return null;
  if (tipo === "media") return valores.reduce((s, x) => s + x, 0) / valores.length;
  const o = [...valores].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? (o[m] ?? null) : ((o[m - 1] ?? 0) + (o[m] ?? 0)) / 2;
}

// ---------- cálculo por veículo ----------
export interface VeiculoMatriz {
  modelo: string | null; codigo_fipe: string | null; ano_modelo: string | null; km: number | null;
  custo_total: number | null; fipe: number | null; dados_estoque: Record<string, unknown> | null;
  /** Qtde Part. Avaliações gravada no cruzamento (Em Oferta > Ativos > 0). Ausente = usa campo_participacoes legado. */
  participacoes_atuais?: number | null; participacoes_invalida?: boolean;
}
export type SituacaoClassificacao = "COMPLETA" | "REDISTRIBUIDA" | "NAO_CALCULADA";
export const LABEL_SITUACAO: Record<SituacaoClassificacao, string> = {
  COMPLETA: "Completa", REDISTRIBUIDA: "Redistribuída (sem % FIPE)", NAO_CALCULADA: "Não calculada",
};
const maxPontos = (f: readonly FaixaPontos[]) => f.reduce((m, x) => Math.max(m, x.pontos), 0);
export interface Indicador { valor: number | null; pontos: number | null; amostra?: number; pendencia: string | null }
export interface ResultadoMatriz {
  lances: Indicador; participacoes: Indicador; vendas: Indicador; fipe: Indicador;
  nota: number | null; classe: Classe | null; pendencias: string[];
  /** COMPLETA: 4 indicadores · REDISTRIBUIDA: sem % FIPE, peso redistribuído · NAO_CALCULADA: demais casos. */
  situacao: SituacaoClassificacao;
  /** Soma dos pontos disponíveis antes do ajuste e fator aplicado (1 quando completa). */
  nota_base: number | null; fator: number | null;
  participacoes_atuais: number | null; faixa: FaixaParticipacao | null;
  regra: RegraRegua | null;
  preco_calculado: number | null; teto: number | null; preco_sugerido: number | null;
  pendencias_preco: string[]; alertas: string[];
}

function indicador(valor: number | null, faixas: readonly FaixaPontos[], semDado: string, foraFaixa: string, amostra?: number): Indicador {
  if (valor == null) return { valor: null, pontos: null, pendencia: semDado, ...(amostra != null ? { amostra } : {}) };
  const pontos = pontuar(valor, faixas);
  return { valor, pontos, pendencia: pontos == null ? foraFaixa : null, ...(amostra != null ? { amostra } : {}) };
}

export function calcularMatriz(
  v: VeiculoMatriz, idx: IndicesMatriz, cfg: ConfigMatriz, regua: readonly RegraRegua[],
  basesCarregadas: Readonly<Record<TipoBaseMatriz, boolean>>,
): ResultadoMatriz {
  const modelo = familiaModelo(v.modelo, idx.familias);
  const duplicado = !!modelo && idx.modelosDuplicados.has(modelo);
  const vl = modelo && !duplicado ? idx.vendasLances.get(modelo) : undefined;
  const semVL = !basesCarregadas.vendas_lances ? "Base Vendas e Lances não importada" : !modelo ? "Veículo sem modelo"
    : duplicado ? "Modelo duplicado em Vendas e Lances: corrigir a planilha" : "Modelo não encontrado em Vendas e Lances";

  // Interesse: arredonda a média de lances sempre para cima (2,3 → 3).
  const lances = indicador(vl ? Math.ceil(vl.lances) : null, cfg.lances, semVL, "Média de lances fora das faixas configuradas");
  if (vl && lances.valor != null) lances.valor = vl.lances;
  const vendas = indicador(vl ? vl.vendas : null, cfg.vendas, semVL, "Vendas totais fora das faixas configuradas");

  const pm = modelo ? idx.participacoesModelo.get(modelo) : undefined;
  const participacoes = indicador(pm?.media ?? null, cfg.participacoes,
    !basesCarregadas.historico_aa ? "Base Vendidos Base não importada" : !modelo ? "Veículo sem modelo"
      : `Modelo sem vendas no Vendidos Base nos últimos ${JANELA_DIAS} dias`,
    "Média de participações fora das faixas configuradas", pm?.n ?? 0);

  let fipe: Indicador;
  const codigo = normalizarCodigoFipe(v.codigo_fipe);
  const ano = normalizarAno(v.ano_modelo);
  const fk = faixaKm(v.km);
  if (!basesCarregadas.historico_fipe) fipe = { valor: null, pontos: null, pendencia: "Base % FIPE não importada" };
  else if (!codigo || ano == null || fk == null) fipe = { valor: null, pontos: null, pendencia: "Veículo sem código FIPE, ano ou km" };
  else if (!cfg.estatistica_fipe) fipe = { valor: null, pontos: null, pendencia: "Estatística do %FIPE (média ou mediana) não definida" };
  else {
    // Sem vendas na faixa de km: usa código FIPE + ano (decisão do gestor).
    const naFaixa = idx.fipe.get(chaveFipe(codigo, ano, fk)) ?? [];
    const amostra = naFaixa.length > 0 ? naFaixa : (idx.fipeAno?.get(`${codigo}|${ano}`) ?? []);
    fipe = amostra.length === 0
      ? { valor: null, pontos: null, amostra: 0, pendencia: `Sem histórico correspondente nos últimos ${JANELA_DIAS} dias: FIPE ${codigo} / ${ano} / ${rotuloFaixaKm(fk)}` }
      : indicador(estatistica(amostra, cfg.estatistica_fipe), cfg.fipe, "", "%FIPE fora das faixas configuradas", amostra.length);
  }

  const inds = [lances, participacoes, vendas, fipe];
  const pendencias = inds.map((i) => i.pendencia).filter((p): p is string => !!p);
  const outros = [lances, participacoes, vendas];
  const outrosOk = outros.every((i) => i.pendencia == null && i.pontos != null);
  // % FIPE indisponível = sem valor por falta de dado (não por regra incompleta nem fora das faixas).
  const fipeIndisponivel = fipe.valor == null && !!fipe.pendencia && !!cfg.estatistica_fipe;
  let situacao: SituacaoClassificacao = "NAO_CALCULADA";
  let nota: number | null = null, nota_base: number | null = null, fator: number | null = null;
  if (outrosOk && fipe.pendencia == null && fipe.pontos != null) {
    situacao = "COMPLETA"; fator = 1;
    nota_base = nota = inds.reduce((s, i) => s + (i.pontos ?? 0), 0);
  } else if (outrosOk && fipeIndisponivel) {
    // Redistribui o peso máximo da FIPE proporcionalmente: base / (total − FIPE) × total (padrão base/75×100).
    const total = maxPontos(cfg.lances) + maxPontos(cfg.participacoes) + maxPontos(cfg.vendas) + maxPontos(cfg.fipe);
    const semFipe = total - maxPontos(cfg.fipe);
    if (semFipe > 0) {
      situacao = "REDISTRIBUIDA"; fator = total / semFipe;
      nota_base = outros.reduce((s, i) => s + (i.pontos ?? 0), 0);
      nota = nota_base * fator;
    }
  }
  const classe = nota == null ? null : classeDaNota(nota, cfg.limites_classes ?? LIMITES_PADRAO);

  // Régua: participações atuais do próprio veículo (nunca a média do modelo).
  const pendencias_preco: string[] = [];
  const alertas: string[] = [];
  let participacoes_atuais: number | null = null;
  if (v.participacoes_atuais !== undefined || v.participacoes_invalida !== undefined) {
    // Fonte oficial (v4): Qtde Part. Avaliações das planilhas Em Oferta / Ativos; fora das duas = 0.
    participacoes_atuais = v.participacoes_invalida ? null : (v.participacoes_atuais ?? 0);
    if (participacoes_atuais == null) pendencias_preco.push("Qtde Part. Avaliações vazia ou inválida na planilha");
  } else if (!cfg.campo_participacoes) pendencias_preco.push("Origem das participações atuais do veículo não definida");
  else {
    const bruto = v.dados_estoque ? lerCampo(v.dados_estoque, [cfg.campo_participacoes]) : undefined;
    participacoes_atuais = parseNumero(bruto);
    if (participacoes_atuais == null) pendencias_preco.push(`Veículo sem valor em "${cfg.campo_participacoes}"`);
  }
  const faixa = faixaParticipacao(participacoes_atuais);
  if (!classe) pendencias_preco.push("Classe pendente de dados");
  const regra = classe && faixa ? (regua.find((r) => r.classe === classe && r.faixa === faixa) ?? null) : null;
  if (classe && faixa) {
    if (!regra || regra.perc_custo == null) pendencias_preco.push(`Percentual sobre custo não definido para ${classe} / ${LABEL_FAIXA[faixa]}`);
    if (!regra || regra.teto_fipe == null) pendencias_preco.push(`Teto % FIPE não definido para ${classe} / ${LABEL_FAIXA[faixa]}`);
  }
  if (v.custo_total == null || v.custo_total <= 0) pendencias_preco.push("Veículo sem custo total");
  if (v.fipe == null || v.fipe <= 0) pendencias_preco.push("Veículo sem FIPE");

  let preco_calculado: number | null = null, teto: number | null = null, preco_sugerido: number | null = null;
  if (pendencias_preco.length === 0 && regra && regra.perc_custo != null && regra.teto_fipe != null && v.custo_total && v.fipe) {
    preco_calculado = v.custo_total * (1 + regra.perc_custo / 100);
    teto = v.fipe * (regra.teto_fipe / 100);
    preco_sugerido = Math.min(preco_calculado, teto);
    if (preco_sugerido < v.custo_total) alertas.push("Preço inicial abaixo do custo (teto FIPE)");
  }
  return { lances, participacoes, vendas, fipe, nota, classe, pendencias, situacao, nota_base, fator, participacoes_atuais, faixa, regra,
    preco_calculado, teto, preco_sugerido, pendencias_preco, alertas };
}
