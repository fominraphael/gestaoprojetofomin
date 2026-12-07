import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { getHistoricoVeiculo, type VeiculoCompleto } from "@/lib/repasse-dados";
import { AprovarPreco } from "./AprovarPreco";
import { StatusBadge } from "./colunas";
import { dataHora, moeda, numero } from "./formatos";

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="space-y-2"><h3 className="text-sm font-semibold">{titulo}</h3>{children}</section>;
}
function Item({ k, v }: { k: string; v: ReactNode }) {
  return <div className="flex justify-between gap-3 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right">{v ?? "—"}</span></div>;
}
const BASES: Record<string, string> = { vendidos: "Vendidos", oferta: "Em oferta", ativos: "Ativos" };

export interface DetalheVeiculoProps { veiculo: VeiculoCompleto | null; podeAprovar: boolean; onClose: () => void }

export function DetalheVeiculo({ veiculo: v, podeAprovar, onClose }: DetalheVeiculoProps) {
  const hist = useQuery({ queryKey: ["repasse", "historico", v?.id], queryFn: () => getHistoricoVeiculo(v!.id), enabled: !!v });
  const alertas = Array.isArray(v?.alertas) ? (v.alertas as string[]) : [];
  const memC = (v?.memoria_classificacao ?? null) as {
    regra?: string | null; situacao?: string; fator?: number | null; pontuacao_base?: number | null; calculado_em?: string;
    indicador_ausente?: string | null; motivo_ausencia?: string | null;
    indicadores?: unknown;
  } | null;
  const inds = Array.isArray(memC?.indicadores) ? (memC.indicadores as { campo: string; valor: number | null; pontos: number | null; peso: number; pendencia?: string | null }[]) : [];
  const fmt = (n: number | null | undefined) => n == null ? "—" : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  const SIT: Record<string, string> = { COMPLETA: "Completa", REDISTRIBUIDA: "Redistribuída (sem % FIPE)", NAO_CALCULADA: "Não calculada" };
  return (
    <Sheet open={!!v} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        {v && <>
          <SheetHeader><SheetTitle className="font-mono">{v.placa} · {v.modelo ?? ""}</SheetTitle></SheetHeader>
          <div className="space-y-5 mt-4">
            <Secao titulo="Identificação (fonte: estoque)">
              <Item k="Ano/Modelo" v={v.ano_modelo} /><Item k="Chassi" v={v.chassi} /><Item k="Código FIPE" v={v.codigo_fipe} />
              <Item k="Regional / Loja" v={`${v.regional ?? "—"} / ${v.loja ?? "—"}`} /><Item k="Dias em estoque" v={numero(v.dias_estoque)} />
              <Item k="Custo total" v={moeda(v.custo_total)} /><Item k="FIPE" v={moeda(v.fipe)} />
              <Item k="Classificação na planilha (ignorada)" v={v.classificacao_origem} />
            </Secao>
            <Secao titulo="Situação operacional (calculado)">
              <Item k="Status" v={<StatusBadge status={v.status_atual} />} />
              <Item k="Bases encontradas" v={v.bases_encontradas.length ? v.bases_encontradas.map((b) => BASES[b] ?? b).join(", ") : "Somente estoque"} />
              <Item k="Última atualização" v={dataHora(v.atualizado_em)} />
              {alertas.map((a) => <p key={a} className="text-xs text-destructive">{a}</p>)}
            </Secao>
            <Secao titulo="Estratégia">
              <Item k="Classificação" v={v.classificacao_atual ? <Badge variant="outline">{v.classificacao_atual}</Badge> : "Sem regra ativa"} />
              <Item k="Pontuação final" v={fmt(v.pontuacao_atual)} />
              {memC?.situacao && <Item k="Situação da classificação" v={SIT[memC.situacao] ?? memC.situacao} />}
              {memC?.situacao === "REDISTRIBUIDA" && <>
                <Item k="Indicador ausente" v={memC.indicador_ausente} />
                <Item k="Motivo" v={memC.motivo_ausencia} />
                <Item k="Pontuação dos 3 indicadores" v={fmt(memC.pontuacao_base)} />
                <Item k="Fator aplicado" v={`× ${fmt(memC.fator)} (100 / 75)`} />
              </>}
              {memC?.calculado_em && <Item k="Calculado em" v={dataHora(memC.calculado_em)} />}
              {memC?.regra && <Item k="Regra aplicada" v={memC.regra} />}
              {inds.map((i) => <Item key={i.campo} k={`· ${i.campo} (máx. ${i.peso})`} v={i.pontos == null ? (i.pendencia ?? "—") : `${fmt(i.valor)} → ${fmt(i.pontos)} pts`} />)}
              <Item k="Preço sugerido" v={moeda(v.preco_sugerido_atual)} />
              {v.memoria_preco != null && <pre className="text-xs bg-muted rounded p-2 whitespace-pre-wrap">{JSON.stringify(v.memoria_preco, null, 2)}</pre>}
              <Item k="Preço aprovado" v={moeda(v.preco_aprovado_atual)} />
              <Item k="Situação do preço" v={v.situacao_preco} />
              <Item k="Aprovado por" v={v.aprovado_por_nome ? `${v.aprovado_por_nome} · ${dataHora(v.aprovado_em)}` : "—"} />
              <Item k="Situação do anúncio" v={v.situacao_anuncio} />
              {podeAprovar && <AprovarPreco v={v} />}
            </Secao>
            <Secao titulo="Histórico">
              {hist.isLoading && <Skeleton className="h-24 w-full" />}
              {hist.data && (
                <ul className="space-y-1 text-xs">
                  {[
                    ...hist.data.status.map((h) => ({ t: h.alterado_em, s: `Status: ${h.status_anterior ?? "—"} → ${h.status_novo}` })),
                    ...hist.data.classes.map((h) => ({ t: h.calculado_em, s: `Classificação: ${h.classe_anterior ?? "—"} → ${h.classe ?? "—"}` })),
                    ...hist.data.precos.map((h) => ({ t: h.registrado_em, s: h.tipo_registro === "sugestao" ? `Preço sugerido: ${moeda(h.preco_sugerido)}` : `${h.tipo_aprovacao}: ${moeda(h.preco_aprovado)} (sugerido ${moeda(h.preco_sugerido)}) por ${h.usuario_nome ?? "—"}` })),
                    ...hist.data.anuncios.map((h) => ({ t: h.marcado_em, s: `Marcado como anunciado por ${h.usuario_nome ?? "—"} (${moeda(h.preco_aprovado)})` })),
                  ].sort((a, b) => b.t.localeCompare(a.t)).map((h) => (
                    <li key={`${h.t}-${h.s}`} className="flex gap-2"><span className="text-muted-foreground whitespace-nowrap">{dataHora(h.t)}</span><span>{h.s}</span></li>
                  ))}
                </ul>
              )}
            </Secao>
          </div>
        </>}
      </SheetContent>
    </Sheet>
  );
}
