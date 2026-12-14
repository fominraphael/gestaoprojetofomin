// Regras de negócio puras do módulo Gestão de Estoque REPASSE.
// Nada aqui depende de interface ou banco: tudo é testável isoladamente.

export type TipoBase = "estoque" | "vendidos" | "oferta" | "ativos";
export type StatusRepasse = "VENDIDO" | "EM OFERTA" | "ATIVO" | "PENDENTE ANÚNCIO";
export type Classe = "A" | "B" | "C" | "D";
export type SituacaoPreco = "SEM CÁLCULO" | "SUGERIDO" | "APROVADO" | "ALTERADO E APROVADO";
export type SituacaoAnuncio = "NÃO ENVIADO" | "À ANUNCIAR" | "ANUNCIADO";

export const TIPOS_BASE: { id: TipoBase; label: string; descricao: string }[] = [
  { id: "estoque", label: "Estoque REPASSE", descricao: "Base mãe: somente estas placas compõem a listagem." },
  { id: "vendidos", label: "Veículos vendidos", descricao: "Identifica placas vendidas." },
  { id: "oferta", label: "Veículos em oferta", descricao: "Carros em oferta no momento da importação." },
  { id: "ativos", label: "Veículos ativos", descricao: "Cadastrados na plataforma, mas fora de oferta." },
];
export const STATUS_LISTA: StatusRepasse[] = ["PENDENTE ANÚNCIO", "ATIVO", "EM OFERTA", "VENDIDO"];
export const CLASSES: Classe[] = ["A", "B", "C", "D"];
export const SITUACOES_PRECO: SituacaoPreco[] = ["SEM CÁLCULO", "SUGERIDO", "APROVADO", "ALTERADO E APROVADO"];
export const SITUACOES_ANUNCIO: SituacaoAnuncio[] = ["NÃO ENVIADO", "À ANUNCIAR", "ANUNCIADO"];

const PADRAO_PLACA = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

/** Maiúsculas, sem espaços, hífen ou qualquer caractere não alfanumérico. */
export function normalizarPlaca(p: unknown): string {
  return String(p ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}
export function placaValida(p: string): boolean {
  return PADRAO_PLACA.test(p);
}

/** Mesma prioridade aplicada no banco: VENDIDO > EM OFERTA > ATIVO > PENDENTE ANÚNCIO. */
export function derivarStatus(bases: readonly string[]): StatusRepasse {
  if (bases.includes("vendidos")) return "VENDIDO";
  if (bases.includes("oferta")) return "EM OFERTA";
  if (bases.includes("ativos")) return "ATIVO";
  return "PENDENTE ANÚNCIO";
}

/** Múltiplo de R$ 1.000 mais próximo + R$ 500; empate arredonda para cima. */
export function arredondar500(valor: number): number {
  return Math.floor((valor - 500) / 1000 + 0.5) * 1000 + 500;
}
export function terminaEm500(valor: number | null | undefined): boolean {
  return typeof valor === "number" && Number.isFinite(valor) && valor > 0 && ((valor % 1000) + 1000) % 1000 === 500;
}

/** Converte "R$ 1.234,56", "12%", 1234 em número; vazio → null. */
export function parseNumero(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  let s = String(v).replace(/[R$\s%]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Decodifica entidades HTML (ex.: "Avalia&ccedil;&otilde;es") que algumas exportações trazem nos cabeçalhos. */
function decodificarEntidades(h: string): string {
  return h.replace(/&([a-z])(acute|grave|circ|tilde|uml|cedil);/gi, "$1").replace(/&amp;/gi, "&").replace(/&#(\d+);/g, (_m, n: string) => String.fromCharCode(Number(n)));
}

export function normalizarCabecalho(h: string): string {
  return decodificarEntidades(h).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Lê valor de uma linha da planilha aceitando variações de cabeçalho. */
export function lerCampo(linha: Record<string, unknown>, nomes: string[]): unknown {
  const alvo = nomes.map(normalizarCabecalho);
  for (const [k, v] of Object.entries(linha)) {
    if (alvo.includes(normalizarCabecalho(k))) return v;
  }
  return undefined;
}

const texto = (v: unknown): string | null => {
  const s = v == null ? "" : String(v).trim();
  return s ? s : null;
};

export interface CamposEstoque {
  regional: string | null; loja: string | null; modelo: string | null; ano_modelo: string | null;
  cor: string | null; km: number | null; combustivel: string | null; dias_estoque: number | null;
  custo_total: number | null; valor_custo: number | null; valor_anunciado: number | null;
  fipe: number | null; perc_fipe: number | null; codigo_fipe: string | null; fotos_qtd: number | null;
  leads_60: number | null; classificacao: string | null; chassi: string | null; chassi_resumido: string | null;
  acao: string | null; finalidade: string | null; origem: string | null; status_estoque: string | null;
}

export function mapearLinhaEstoque(l: Record<string, unknown>): CamposEstoque {
  const int = (v: unknown) => { const n = parseNumero(v); return n == null ? null : Math.round(n); };
  return {
    regional: texto(lerCampo(l, ["Regional"])),
    loja: texto(lerCampo(l, ["Filial", "Loja"])),
    modelo: texto(lerCampo(l, ["Modelo"])),
    // Nova planilha: AnoModelo (Fab/Mod "2019/2020" não é usado).
    ano_modelo: texto(lerCampo(l, ["AnoModelo"])) ?? texto(lerCampo(l, ["Ano/Mod", "Ano/Modelo"])),
    cor: texto(lerCampo(l, ["Cor"])),
    km: parseNumero(lerCampo(l, ["Km", "Quilometragem"])),
    combustivel: texto(lerCampo(l, ["Combustivel", "Combustível"])),
    dias_estoque: int(lerCampo(l, ["Dias Em Estoque", "Dias Estoque"])),
    // "Custo Total Final" na nova planilha; "C. TOTAL" é outro valor e não é usado.
    custo_total: parseNumero(lerCampo(l, ["Custo Total Final"]) ?? lerCampo(l, ["Custo Total"])),
    valor_custo: parseNumero(lerCampo(l, ["Valor Custo"])),
    valor_anunciado: parseNumero(lerCampo(l, ["Valor Anunciado"])),
    fipe: parseNumero(lerCampo(l, ["FIPE ATUAL"]) ?? lerCampo(l, ["Fipe"])),
    perc_fipe: percFipe(l),
    codigo_fipe: texto(lerCampo(l, ["Codigo Fipe", "Código Fipe"])),
    fotos_qtd: int(lerCampo(l, ["QuantidadeDeFotos", "Fotos (QNT)", "Fotos"])),
    leads_60: int(lerCampo(l, ["Leads 60 Dias"])),
    classificacao: texto(lerCampo(l, ["Classificação", "Classificacao"])),
    chassi: texto(lerCampo(l, ["Chassi"]))?.toUpperCase() ?? null,
    chassi_resumido: texto(lerCampo(l, ["ChassiResumido", "Chassi Resumido"])),
    acao: texto(lerCampo(l, ["AcaoVarejo", "Ação", "Acao"])),
    finalidade: texto(lerCampo(l, ["Finalidade"])),
    origem: texto(lerCampo(l, ["Origem"])),
    status_estoque: texto(lerCampo(l, ["Status"]))?.replace(/\s+/g, " ") ?? null,
  };
}

/** % FIPE = Valor Anunciado ÷ FIPE ATUAL × 100 (anunciado 0 → 0); planilha antiga traz a coluna pronta. */
function percFipe(l: Record<string, unknown>): number | null {
  const pronto = parseNumero(lerCampo(l, ["% Fipe", "Perc Fipe"]));
  if (pronto != null) return pronto;
  const an = parseNumero(lerCampo(l, ["Valor Anunciado"]));
  const fp = parseNumero(lerCampo(l, ["FIPE ATUAL"]) ?? lerCampo(l, ["Fipe"]));
  if (an == null || fp == null || fp <= 0) return null;
  return an === 0 ? 0 : Math.round((an / fp) * 10000) / 100;
}

// ---------------- Leitura das planilhas (v4) ----------------

/** Rodapés "Total Veículos: N" / "Total Valor de Compra: R$ …" não são veículos. */
export function linhaRodape(l: Record<string, unknown>): boolean {
  return Object.values(l).some((v) => typeof v === "string" && /^\s*total\b/i.test(v));
}

/**
 * Converte a matriz da planilha em objetos: localiza a linha de cabeçalho que contém "Placa"
 * (exportações HTML podem ter títulos acima), apara espaços de cabeçalhos e valores e descarta rodapés.
 */
export function linhasDaMatriz(matriz: readonly unknown[][]): Record<string, unknown>[] {
  const iCab = matriz.findIndex((r) => r.some((c) => typeof c === "string" && normalizarCabecalho(c) === "placa"));
  if (iCab < 0) return [];
  const cab = (matriz[iCab] ?? []).map((c) => (c == null ? "" : String(c).trim()));
  const out: Record<string, unknown>[] = [];
  for (const linha of matriz.slice(iCab + 1)) {
    const o: Record<string, unknown> = {};
    let vazia = true;
    cab.forEach((h, i) => {
      if (!h) return;
      let v = linha[i] ?? null;
      if (typeof v === "string") { v = v.trim(); if (v === "") v = null; }
      if (v != null) vazia = false;
      o[h] = v;
    });
    if (!vazia && !linhaRodape(o)) out.push(o);
  }
  return out;
}

/** "Qtde Part. Avaliações": inteiro ≥ 0 em texto, ou "INVALIDA" para vazio/não numérico. */
export function lerParticipacoes(l: Record<string, unknown>): string {
  const bruto = lerCampo(l, ["Qtde Part. Avaliações", "Qtde Part Avaliacoes"]);
  const s = bruto == null ? "" : String(bruto).trim();
  if (!/^\d+([.,]0+)?$/.test(s)) return "INVALIDA";
  return String(parseInt(s, 10));
}

/** "Valor Inicial Cadastro" usa ponto decimal (52500.00); 0 ou vazio → null. */
export function lerValorInicial(l: Record<string, unknown>): number | null {
  const b = lerCampo(l, ["Valor Inicial Cadastro"]);
  const n = typeof b === "number" ? b : b == null ? NaN : Number(String(b).trim().replace(/[R$\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Estoque diário vem só com REPASSE; outra finalidade é ignorada e informada no resumo. */
export function finalidadeRepasse(l: Record<string, unknown>): boolean {
  const f = lerCampo(l, ["Finalidade"]);
  return f == null || String(f).trim() === "" || String(f).trim().toUpperCase() === "REPASSE";
}

// ---------------- Classificação parametrizável ----------------

/** Campos numéricos disponíveis para indicadores (sem fixar quais serão usados). */
export const CAMPOS_INDICADOR = [
  { id: "dias_estoque", label: "Dias em estoque" },
  { id: "km", label: "Quilometragem" },
  { id: "custo_total", label: "Custo total" },
  { id: "fipe", label: "FIPE" },
  { id: "perc_fipe", label: "% FIPE" },
  { id: "fotos_qtd", label: "Fotos (qtd)" },
  { id: "leads_60", label: "Leads 60 dias" },
  { id: "valor_anunciado", label: "Valor anunciado" },
  { id: "ano", label: "Ano modelo" },
] as const;
export type CampoIndicador = (typeof CAMPOS_INDICADOR)[number]["id"];

export interface FaixaIndicador { min: number | null; max: number | null; pontos: number }
export interface IndicadorConfig { campo: CampoIndicador; peso: number; faixas: FaixaIndicador[] }
export interface ConfigClassificacao {
  indicadores: IndicadorConfig[];
  /** Pontuação mínima de cada classe; avaliadas de A para D. */
  limites: Record<Classe, number>;
}

export interface DadosVeiculo {
  dias_estoque: number | null; km: number | null; custo_total: number | null; fipe: number | null;
  perc_fipe: number | null; fotos_qtd: number | null; leads_60: number | null;
  valor_anunciado: number | null; ano_modelo: string | null;
}

export function valorCampo(v: DadosVeiculo, campo: CampoIndicador): number | null {
  if (campo === "ano") {
    const m = /(\d{4})\s*$/.exec(v.ano_modelo ?? "") ?? /(\d{4})/.exec(v.ano_modelo ?? "");
    return m?.[1] ? Number(m[1]) : null;
  }
  const n = v[campo];
  return typeof n === "number" && Number.isFinite(n) ? n : null;
}

export interface ResultadoClassificacao {
  classe: Classe | null;
  pontuacao: number | null;
  memoria: { campo: string; valor: number | null; pontos: number | null; peso: number }[];
  falha?: string;
}

export function classificar(v: DadosVeiculo, cfg: ConfigClassificacao | null): ResultadoClassificacao {
  if (!cfg || cfg.indicadores.length === 0) return { classe: null, pontuacao: null, memoria: [] };
  const memoria: ResultadoClassificacao["memoria"] = [];
  let total = 0;
  for (const ind of cfg.indicadores) {
    const valor = valorCampo(v, ind.campo);
    const faixa = valor == null ? undefined : ind.faixas.find(
      (f) => (f.min == null || valor >= f.min) && (f.max == null || valor <= f.max),
    );
    memoria.push({ campo: ind.campo, valor, pontos: faixa?.pontos ?? null, peso: ind.peso });
    if (valor == null) return { classe: null, pontuacao: null, memoria, falha: `Sem dado de ${ind.campo}` };
    if (!faixa) return { classe: null, pontuacao: null, memoria, falha: `Valor ${valor} de ${ind.campo} fora das faixas` };
    total += faixa.pontos * ind.peso;
  }
  const pontuacao = Math.round(total * 100) / 100;
  const classe = CLASSES.find((c) => pontuacao >= cfg.limites[c]) ?? "D";
  return { classe, pontuacao, memoria };
}

// ---------------- Preço inicial parametrizável ----------------

export interface ConfigPreco {
  base: "fipe" | "custo_total" | "valor_anunciado";
  /** Percentual da base por classe (ex.: 95 = 95%). Ausente = sem cálculo. */
  percentuais: Partial<Record<Classe, number>>;
}
export interface ResultadoPreco {
  preco_calculado: number | null;
  preco_sugerido: number | null;
  memoria: Record<string, unknown>;
  falha?: string;
}

export function calcularPreco(v: DadosVeiculo, classe: Classe | null, cfg: ConfigPreco | null): ResultadoPreco {
  if (!cfg) return { preco_calculado: null, preco_sugerido: null, memoria: {} };
  if (!classe) return { preco_calculado: null, preco_sugerido: null, memoria: {}, falha: "Sem classificação para calcular o preço" };
  const pct = cfg.percentuais[classe];
  const base = v[cfg.base];
  if (pct == null) return { preco_calculado: null, preco_sugerido: null, memoria: { classe }, falha: `Sem percentual para a classe ${classe}` };
  if (base == null || base <= 0) return { preco_calculado: null, preco_sugerido: null, memoria: { classe, base: cfg.base }, falha: `Sem valor de ${cfg.base}` };
  const calc = Math.round(base * pct) / 100;
  const sugerido = arredondar500(calc);
  return {
    preco_calculado: calc,
    preco_sugerido: sugerido,
    memoria: { classe, base: cfg.base, valor_base: base, percentual: pct, preco_calculado: calc, arredondamento: "múltiplo de 1.000 + 500", preco_sugerido: sugerido },
  };
}

// ---------------- Filtros e indicadores ----------------

export interface VeiculoRepasse extends DadosVeiculo {
  id: string; placa: string; chassi: string | null; regional: string | null; loja: string | null;
  modelo: string | null; cor: string | null; combustivel: string | null; codigo_fipe: string | null;
  status_atual: StatusRepasse | null; classificacao_atual: Classe | null;
  preco_sugerido_atual: number | null; preco_aprovado_atual: number | null;
  situacao_preco: SituacaoPreco; situacao_anuncio: SituacaoAnuncio;
  anunciado_em: string | null; ultima_importacao_em: string | null;
  status_estoque?: string | null; participacoes_atuais?: number | null; valor_anunciado_aa?: number | null;
  /** Tipos de alertas ativos (preenchido na leitura). */
  tipos_alerta?: string[];
}

export const TIPOS_ALERTA: { id: string; label: string }[] = [
  { id: "participacoes_divergentes", label: "Participações divergentes entre Em Oferta e Ativos" },
  { id: "vendido_voltou_ativos", label: "Vendido e voltou para Ativos" },
  { id: "vendido_status_estoque", label: "Vendido com Status Estoque diferente de Em Pedido" },
];
export const labelAlerta = (t: string) => TIPOS_ALERTA.find((x) => x.id === t)?.label ?? t;

export interface FiltrosRepasse {
  regional: string[]; loja: string[]; classe: string[]; status: string[];
  diasMin: number | null; diasMax: number | null;
  modelo: string[]; ano: string[]; combustivel: string[];
  situacaoPreco: string[]; situacaoAnuncio: string[]; busca: string;
  statusEstoque: string[]; comAlerta: boolean; tipoAlerta: string[];
}
export const FILTROS_VAZIOS: FiltrosRepasse = {
  regional: [], loja: [], classe: [], status: [], diasMin: null, diasMax: null,
  modelo: [], ano: [], combustivel: [], situacaoPreco: [], situacaoAnuncio: [], busca: "",
  statusEstoque: [], comAlerta: false, tipoAlerta: [],
};

/**
 * Status anúncio só vale enquanto o Status AA é PENDENTE ANÚNCIO; nos demais fica vazio.
 * O valor gravado é preservado (com usuário/data), para voltar se o veículo retornar a PENDENTE ANÚNCIO.
 */
export function statusAnuncioExibido(v: Pick<VeiculoRepasse, "status_atual" | "situacao_anuncio">): SituacaoAnuncio | null {
  return v.status_atual === "PENDENTE ANÚNCIO" ? v.situacao_anuncio : null;
}

/** Elegível ao submenu À anunciar: Status AA PENDENTE ANÚNCIO e anúncio A anunciar ou Anunciado (permanece após o check). */
export function noSubmenuAnunciar(v: Pick<VeiculoRepasse, "status_atual" | "situacao_anuncio">): boolean {
  const s = statusAnuncioExibido(v);
  return s === "À ANUNCIAR" || s === "ANUNCIADO";
}

const inclui = (sel: string[], v: string | null) => sel.length === 0 || sel.includes(v ?? "—");

/** Todos os filtros combinados com E (AND). */
export function filtrarVeiculos<T extends VeiculoRepasse>(lista: readonly T[], f: FiltrosRepasse): T[] {
  const q = f.busca.trim().toUpperCase();
  const qPlaca = normalizarPlaca(q);
  return lista.filter((v) =>
    inclui(f.regional, v.regional) && inclui(f.loja, v.loja) && inclui(f.classe, v.classificacao_atual) &&
    inclui(f.status, v.status_atual) && inclui(f.modelo, v.modelo) && inclui(f.ano, v.ano_modelo) &&
    inclui(f.combustivel, v.combustivel) && inclui(f.situacaoPreco, v.situacao_preco) &&
    inclui(f.situacaoAnuncio, statusAnuncioExibido(v)) && inclui(f.statusEstoque, v.status_estoque ?? null) &&
    (!f.comAlerta || (v.tipos_alerta?.length ?? 0) > 0) &&
    (f.tipoAlerta.length === 0 || (v.tipos_alerta ?? []).some((t) => f.tipoAlerta.includes(t))) &&
    (f.diasMin == null || (v.dias_estoque ?? -1) >= f.diasMin) &&
    (f.diasMax == null || (v.dias_estoque != null && v.dias_estoque <= f.diasMax)) &&
    (!q || (qPlaca !== "" && v.placa.includes(qPlaca)) || (v.modelo ?? "").toUpperCase().includes(q) || (v.chassi ?? "").toUpperCase().includes(q)),
  );
}

export const FAIXAS_DIAS = [
  { label: "0–30", min: 0, max: 30 }, { label: "31–60", min: 31, max: 60 },
  { label: "61–90", min: 61, max: 90 }, { label: "91–180", min: 91, max: 180 },
  { label: "180+", min: 181, max: null },
] as const;

export function calcularIndicadores(lista: readonly VeiculoRepasse[], hojeISO: string) {
  const total = lista.length;
  const contar = <K extends string>(chaves: readonly K[], f: (v: VeiculoRepasse) => string | null) =>
    chaves.map((k) => { const n = lista.filter((v) => f(v) === k).length; return { chave: k, n, pct: total ? (n / total) * 100 : 0 }; });
  return {
    total,
    porStatus: contar(STATUS_LISTA, (v) => v.status_atual),
    porClasse: [...contar(CLASSES, (v) => v.classificacao_atual), (() => { const n = lista.filter((v) => !v.classificacao_atual).length; return { chave: "Sem classe", n, pct: total ? (n / total) * 100 : 0 }; })()],
    pendentesAnuncio: lista.filter((v) => v.status_atual === "PENDENTE ANÚNCIO").length,
    sugeridoNaoAprovado: lista.filter((v) => v.situacao_preco === "SUGERIDO").length,
    aAnunciar: lista.filter((v) => statusAnuncioExibido(v) === "À ANUNCIAR").length,
    anunciadosHoje: lista.filter((v) => statusAnuncioExibido(v) === "ANUNCIADO" && (v.anunciado_em ?? "").slice(0, 10) === hojeISO).length,
    porFaixaDias: FAIXAS_DIAS.map((fx) => ({
      chave: fx.label,
      n: lista.filter((v) => v.dias_estoque != null && v.dias_estoque >= fx.min && (fx.max == null || v.dias_estoque <= fx.max)).length,
    })),
  };
}

/** Data de hoje (America/Sao_Paulo) em AAAA-MM-DD. */
export function hojeSaoPaulo(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
}
