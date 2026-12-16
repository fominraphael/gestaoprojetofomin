/**
 * Regras puras do módulo Certificados digitais.
 * Mantidas sem dependência de banco para serem testáveis e reutilizadas
 * pela tela e pela rotina diária de avisos.
 */

export interface Certificado {
  id: string;
  loja: string;
  cnpj: string;
  /** Data no formato ISO `AAAA-MM-DD`. */
  data_vencimento: string;
  ativo: boolean;
  ultima_notificacao_em: string | null;
}

export type SituacaoCertificado = "vencido" | "vence_hoje" | "em_dia";

/** Data de hoje (`AAAA-MM-DD`) no horário de São Paulo. */
export function hojeSaoPaulo(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

export function situacaoCertificado(dataVencimento: string, hoje: string): SituacaoCertificado {
  if (dataVencimento < hoje) return "vencido";
  if (dataVencimento === hoje) return "vence_hoje";
  return "em_dia";
}

/**
 * Certificados que devem entrar no aviso do dia: ativos e com vencimento
 * hoje ou em data anterior. O aviso se repete diariamente até que a data
 * seja atualizada para um dia posterior ao atual.
 */
export function certificadosParaAvisar<T extends Pick<Certificado, "ativo" | "data_vencimento">>(
  certificados: readonly T[],
  hoje: string,
): T[] {
  return certificados
    .filter((c) => c.ativo && c.data_vencimento <= hoje)
    .sort((a, b) => a.data_vencimento.localeCompare(b.data_vencimento));
}

/** Dias corridos entre o vencimento e hoje (0 = vence hoje). */
export function diasVencido(dataVencimento: string, hoje: string): number {
  const ms = Date.parse(`${hoje}T00:00:00Z`) - Date.parse(`${dataVencimento}T00:00:00Z`);
  return Math.max(0, Math.round(ms / 86_400_000));
}

/** `AAAA-MM-DD` → `DD/MM/AAAA`. */
export function formatarDataBR(iso: string): string {
  const [a, m, d] = iso.split("-");
  return a && m && d ? `${d}/${m}/${a}` : iso;
}

/** Aplica a máscara `00.000.000/0000-00` enquanto o usuário digita. */
export function mascararCnpj(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function cnpjCompleto(valor: string): boolean {
  return valor.replace(/\D/g, "").length === 14;
}

export function emailValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());
}
