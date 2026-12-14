import { toast } from "sonner";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import type { ValorOrdenavel } from "@/lib/ordenacao";
import type { VeiculoCompleto } from "@/lib/repasse-dados";
import { statusAnuncioExibido } from "@/lib/repasse";
import { AlertaSelo } from "./AlertaSelo";
import { ObservacoesBotao } from "./Observacoes";
import { dataHora, moeda, numero } from "./formatos";

export interface ColunaRepasse {
  key: string;
  label: string;
  fixa?: boolean;
  direita?: boolean;
  valor: (v: VeiculoCompleto) => ValorOrdenavel;
  render?: (v: VeiculoCompleto) => ReactNode;
}

export function StatusBadge({ status }: { status: string }) {
  const variant = status === "VENDIDO" ? "secondary" : status === "PENDENTE ANÚNCIO" ? "destructive" : "default";
  return <Badge variant={variant} className="whitespace-nowrap">{status}</Badge>;
}

export const COLUNAS: ColunaRepasse[] = [
  { key: "placa", label: "Placa", fixa: true, valor: (v) => v.placa, render: (v) => <PlacaCopiar placa={v.placa} /> },
  { key: "modelo", label: "Modelo", fixa: true, valor: (v) => v.modelo },
  { key: "alertas", label: "Alertas", fixa: true, valor: (v) => v.alertas_ativos?.length ?? 0, render: (v) => <AlertaSelo v={v} /> },
  { key: "status_atual", label: "Status AA", fixa: true, valor: (v) => v.status_atual, render: (v) => (v.status_atual ? <StatusBadge status={v.status_atual} /> : "") },
  { key: "classificacao_atual", label: "Classe", fixa: true, valor: (v) => v.classificacao_atual, render: (v) => v.classificacao_atual ? <Badge variant="outline">{v.classificacao_atual}</Badge> : "—" },
  { key: "status_estoque", label: "Status Estoque", valor: (v) => v.status_estoque },
  { key: "regional", label: "Regional", valor: (v) => v.regional },
  { key: "loja", label: "Loja", valor: (v) => v.loja },
  { key: "ano_modelo", label: "Ano/Modelo", valor: (v) => v.ano_modelo },
  { key: "cor", label: "Cor", valor: (v) => v.cor },
  { key: "km", label: "Km", direita: true, valor: (v) => v.km, render: (v) => numero(v.km) },
  { key: "combustivel", label: "Combustível", valor: (v) => v.combustivel },
  { key: "dias_estoque", label: "Dias estoque", direita: true, valor: (v) => v.dias_estoque },
  { key: "custo_total", label: "Custo total", direita: true, valor: (v) => v.custo_total, render: (v) => moeda(v.custo_total) },
  { key: "fipe", label: "FIPE", direita: true, valor: (v) => v.fipe, render: (v) => moeda(v.fipe) },
  { key: "perc_fipe", label: "% FIPE", direita: true, valor: (v) => v.perc_fipe, render: (v) => (v.perc_fipe == null ? "—" : `${numero(v.perc_fipe)}%`) },
  { key: "participacoes_atuais", label: "Participações", direita: true, valor: (v) => v.participacoes_atuais, render: (v) => (v.participacoes_invalida ? "Inválida" : numero(v.participacoes_atuais)) },
  { key: "valor_anunciado_aa", label: "Valor Anunciado AA", direita: true, valor: (v) => v.valor_anunciado_aa, render: (v) => (v.valor_anunciado_aa ? moeda(v.valor_anunciado_aa) : "") },
  { key: "preco_sugerido_atual", label: "Preço sugerido", direita: true, valor: (v) => v.preco_sugerido_atual, render: (v) => moeda(v.preco_sugerido_atual) },
  { key: "preco_aprovado_atual", label: "Preço aprovado", direita: true, valor: (v) => v.preco_aprovado_atual, render: (v) => moeda(v.preco_aprovado_atual) },
  { key: "situacao_preco", label: "Situação preço", valor: (v) => v.situacao_preco },
  { key: "situacao_anuncio", label: "Situação anúncio", valor: (v) => statusAnuncioExibido(v), render: (v) => statusAnuncioExibido(v) ?? "" },
  { key: "observacoes", label: "Observações", fixa: true, valor: () => null, render: (v) => <ObservacoesBotao veiculoId={v.id} placa={v.placa} /> },
  { key: "chassi", label: "Chassi", valor: (v) => v.chassi },
  { key: "codigo_fipe", label: "Código FIPE", valor: (v) => v.codigo_fipe },
  { key: "aprovado_em", label: "Aprovado em", valor: (v) => (v.aprovado_em ? new Date(v.aprovado_em) : null), render: (v) => dataHora(v.aprovado_em) },
  { key: "ultima_importacao_em", label: "Última importação", valor: (v) => (v.ultima_importacao_em ? new Date(v.ultima_importacao_em) : null), render: (v) => dataHora(v.ultima_importacao_em) },
];

export const COLUNAS_PADRAO = COLUNAS.filter((c) => c.key !== "chassi" && c.key !== "codigo_fipe" && c.key !== "aprovado_em").map((c) => c.key);
export const colunaPorKey = (k: string) => COLUNAS.find((c) => c.key === k);

/** Copia a placa sem abrir o painel de detalhes da linha. */
function PlacaCopiar({ placa }: { placa: string }) {
  return (
    <button type="button" title="Copiar placa" aria-label={`Copiar placa ${placa}`}
      className="font-mono font-semibold rounded px-1 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={(e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(placa)
          .then(() => toast.success(`Placa ${placa} copiada`))
          .catch(() => toast.error("Não foi possível copiar a placa"));
      }}>
      {placa}
    </button>
  );
}
