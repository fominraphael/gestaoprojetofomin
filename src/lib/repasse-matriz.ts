// Matriz de Repasse e Régua de Leilões — cálculo puro (sem acesso a dados).
// Regras definidas na especificação; pontos e faixas ficam em configuração editável.
import { lerCampo, normalizarCabecalho, parseNumero, type Classe } from "./repasse";

export type TipoBaseMatriz = "vendas_lances" | "historico_aa" | "historico_fipe";
export const BASES_MATRIZ: { id: TipoBaseMatriz; label: string; colunas: string }[] = [
  { id: "vendas_lances", label: "Vendas e Lances", colunas: "Modelo, Vendas Totais, Média Lances" },
  { id: "historico_aa", label: "Histórico de vendas AA", colunas: "Modelo, Qtd Avaliações" },
  { id: "historico_fipe", label: "Histórico de vendas com FIPE", colunas: "Código FIPE, Ano Modelo, Km, %FIPE" },
];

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

export const CONFIG_PADRAO: ConfigMatriz = { ...REGRAS_SUGERIDAS, estatistica_fipe: null, campo_participacoes: null };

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

export function classeDaNota(nota: number): Classe {
  if (nota >= 80) return "A";
  if (nota >= 70) return "B";
  if (nota >= 55) return "C";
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
    { campo: "modelo", nomes: ["Modelo"] },
    { campo: "qtd", nomes: ["Qtd Avaliações", "Qtd Avaliacoes", "Quantidade Avaliações"] },
  ],
  historico_fipe: [
    { campo: "codigo", nomes: ["Código FIPE", "Codigo FIPE", "Cod FIPE", "Cód FIPE"] },
    { campo: "ano", nomes: ["Ano Modelo", "Ano/Mod", "Ano/Modelo"] },
    { campo: "km", nomes: ["Km", "Quilometragem", "KM Atual"] },
    { campo: "perc", nomes: ["%FIPE", "% FIPE", "Perc FIPE", "Percentual FIPE"] },
  ],
};

/** Retorna as colunas obrigatórias ausentes no cabeçalho. */
export function colunasAusentes(tipo: TipoBaseMatriz, cabecalho: readonly string[]): string[] {
  const norm = new Set(cabecalho.map(normalizarCabecalho));
  return COLUNAS_BASE[tipo].filter((c) => !c.nomes.some((n) => norm.has(normalizarCabecalho(n)))).map((c) => c.nomes[0] ?? c.campo);
}

export function lerLinhaBase(tipo: TipoBaseMatriz, l: Record<string, unknown>, nLinha: number): LinhaLida {
  const v = (campo: string) => lerCampo(l, COLUNAS_BASE[tipo].find((c) => c.campo === campo)?.nomes ?? []);
  if (tipo === "historico_fipe") {
    const codigo = normalizarCodigoFipe(v("codigo"));
    const ano = normalizarAno(v("ano"));
    const km = parseNumero(v("km"));
    const perc = normalizarPercentual(parseNumero(v("perc")));
    if (!codigo || ano == null || km == null || perc == null) return { dados: null, erro: `Linha ${nLinha}: código FIPE, ano, km ou %FIPE inválido` };
    return { dados: { codigo, ano, km, perc }, erro: null };
  }
  const modelo = normalizarModelo(v("modelo"));
  if (!modelo) return { dados: null, erro: `Linha ${nLinha}: modelo vazio` };
  if (tipo === "vendas_lances") {
    const vendas = parseNumero(v("vendas"));
    const lances = parseNumero(v("lances"));
    if (vendas == null || lances == null) return { dados: null, erro: `Linha ${nLinha}: Vendas Totais ou Média Lances inválido` };
    return { dados: { modelo, vendas, lances }, erro: null };
  }
  const qtd = parseNumero(v("qtd"));
  if (qtd == null) return { dados: null, erro: `Linha ${nLinha}: Qtd Avaliações inválido` };
  return { dados: { modelo, qtd }, erro: null };
}

// ---------- índices agregados ----------
export interface BasesMatriz {
  vendas_lances: { modelo: string; vendas: number; lances: number }[];
  historico_aa: { modelo: string; qtd: number }[];
  historico_fipe: { codigo: string; ano: number; km: number; perc: number }[];
}
export interface IndicesMatriz {
  vendasLances: Map<string, { vendas: number; lances: number }>;
  participacoesModelo: Map<string, number>;
  fipe: Map<string, number[]>;
}

export const chaveFipe = (codigo: string, ano: number, fk: number) => `${codigo}|${ano}|${fk}`;

export function montarIndices(b: BasesMatriz): IndicesMatriz {
  // Modelo repetido em Vendas e Lances: soma vendas e média ponderada dos lances.
  const vl = new Map<string, { vendas: number; somaL: number; n: number }>();
  for (const r of b.vendas_lances) {
    const a = vl.get(r.modelo) ?? { vendas: 0, somaL: 0, n: 0 };
    a.vendas += r.vendas; a.somaL += r.lances; a.n += 1;
    vl.set(r.modelo, a);
  }
  const vendasLances = new Map([...vl].map(([k, a]) => [k, { vendas: a.vendas, lances: a.somaL / a.n }]));
  const aa = new Map<string, { s: number; n: number }>();
  for (const r of b.historico_aa) {
    const a = aa.get(r.modelo) ?? { s: 0, n: 0 };
    a.s += r.qtd; a.n += 1; aa.set(r.modelo, a);
  }
  const participacoesModelo = new Map([...aa].map(([k, a]) => [k, a.s / a.n]));
  const fipe = new Map<string, number[]>();
  for (const r of b.historico_fipe) {
    const fk = faixaKm(r.km);
    if (fk == null) continue;
    const k = chaveFipe(r.codigo, r.ano, fk);
    const l = fipe.get(k) ?? [];
    l.push(r.perc); fipe.set(k, l);
  }
  return { vendasLances, participacoesModelo, fipe };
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
}
export interface Indicador { valor: number | null; pontos: number | null; amostra?: number; pendencia: string | null }
export interface ResultadoMatriz {
  lances: Indicador; participacoes: Indicador; vendas: Indicador; fipe: Indicador;
  nota: number | null; classe: Classe | null; pendencias: string[];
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
  const modelo = normalizarModelo(v.modelo);
  const vl = modelo ? idx.vendasLances.get(modelo) : undefined;
  const semVL = !basesCarregadas.vendas_lances ? "Base Vendas e Lances não importada" : !modelo ? "Veículo sem modelo" : "Modelo não encontrado em Vendas e Lances";

  // Interesse: arredonda a média de lances sempre para cima (2,3 → 3).
  const lances = indicador(vl ? Math.ceil(vl.lances) : null, cfg.lances, semVL, "Média de lances fora das faixas configuradas");
  if (vl && lances.valor != null) lances.valor = vl.lances;
  const vendas = indicador(vl ? vl.vendas : null, cfg.vendas, semVL, "Vendas totais fora das faixas configuradas");

  const pm = modelo ? idx.participacoesModelo.get(modelo) : undefined;
  const participacoes = indicador(pm ?? null, cfg.participacoes,
    !basesCarregadas.historico_aa ? "Base Histórico AA não importada" : !modelo ? "Veículo sem modelo" : "Modelo não encontrado no Histórico AA",
    "Média de participações fora das faixas configuradas");

  let fipe: Indicador;
  const codigo = normalizarCodigoFipe(v.codigo_fipe);
  const ano = normalizarAno(v.ano_modelo);
  const fk = faixaKm(v.km);
  if (!basesCarregadas.historico_fipe) fipe = { valor: null, pontos: null, pendencia: "Base Histórico FIPE não importada" };
  else if (!codigo || ano == null || fk == null) fipe = { valor: null, pontos: null, pendencia: "Veículo sem código FIPE, ano ou km" };
  else if (!cfg.estatistica_fipe) fipe = { valor: null, pontos: null, pendencia: "Estatística do %FIPE (média ou mediana) não definida" };
  else {
    const amostra = idx.fipe.get(chaveFipe(codigo, ano, fk)) ?? [];
    fipe = amostra.length === 0
      ? { valor: null, pontos: null, amostra: 0, pendencia: `Sem histórico para FIPE ${codigo} / ${ano} / ${rotuloFaixaKm(fk)}` }
      : indicador(estatistica(amostra, cfg.estatistica_fipe), cfg.fipe, "", "%FIPE fora das faixas configuradas", amostra.length);
  }

  const inds = [lances, participacoes, vendas, fipe];
  const pendencias = inds.map((i) => i.pendencia).filter((p): p is string => !!p);
  const nota = pendencias.length === 0 ? inds.reduce((s, i) => s + (i.pontos ?? 0), 0) : null;
  const classe = nota == null ? null : classeDaNota(nota);

  // Régua: participações atuais do próprio veículo (nunca a média do modelo).
  const pendencias_preco: string[] = [];
  const alertas: string[] = [];
  let participacoes_atuais: number | null = null;
  if (!cfg.campo_participacoes) pendencias_preco.push("Origem das participações atuais do veículo não definida");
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
  return { lances, participacoes, vendas, fipe, nota, classe, pendencias, participacoes_atuais, faixa, regra,
    preco_calculado, teto, preco_sugerido, pendencias_preco, alertas };
}
