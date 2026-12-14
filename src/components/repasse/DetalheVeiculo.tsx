import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { labelAlerta, lerCampo } from "@/lib/repasse";
import { marcarAlertaCiente, type AlertaRepasse, type VeiculoCompleto } from "@/lib/repasse-dados";
import { LABEL_FAIXA, type FaixaParticipacao } from "@/lib/repasse-matriz";
import { StatusBadge } from "./colunas";
import { dataHora, moeda, numero } from "./formatos";

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="space-y-2"><h3 className="text-sm font-semibold">{titulo}</h3>{children}</section>;
}
function Item({ k, v }: { k: string; v: ReactNode }) {
  return <div className="flex justify-between gap-3 text-sm"><span className="text-muted-foreground">{k}</span><span className="text-right">{v ?? "—"}</span></div>;
}

function Alerta({ a }: { a: AlertaRepasse }) {
  const qc = useQueryClient();
  const [obs, setObs] = useState("");
  const m = useMutation({
    mutationFn: () => marcarAlertaCiente(a.id, obs),
    onSuccess: () => { toast.success("Alerta marcado como ciente"); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="rounded-md border border-border p-2 space-y-1 text-sm">
      <p className={a.ciente_em ? "text-muted-foreground" : "text-destructive font-medium"}>{labelAlerta(a.tipo)}</p>
      {a.detalhe && <p className="text-xs text-muted-foreground">{a.detalhe}</p>}
      {a.ciente_em ? (
        <p className="text-xs text-muted-foreground">Ciente por {a.ciente_por_nome ?? "—"} em {dataHora(a.ciente_em)}{a.ciente_observacao ? ` — ${a.ciente_observacao}` : ""}</p>
      ) : (
        <div className="space-y-1">
          <Textarea rows={2} placeholder="Observação (opcional)" value={obs} onChange={(e) => setObs(e.target.value)} aria-label="Observação do alerta" />
          <Button size="sm" variant="outline" disabled={m.isPending} onClick={() => m.mutate()}>Ciente</Button>
        </div>
      )}
    </div>
  );
}

export interface DetalheVeiculoProps { veiculo: VeiculoCompleto | null; onClose: () => void }

/** Card somente de consulta: Dados do veículo, Classificação e Sugestão de anúncio. */
export function DetalheVeiculo({ veiculo: v, onClose }: DetalheVeiculoProps) {
  const memC = (v?.memoria_classificacao ?? null) as { indicadores?: unknown } | null;
  const inds = Array.isArray(memC?.indicadores) ? (memC.indicadores as { campo: string; valor: number | null; pontos: number | null; pendencia?: string | null }[]) : [];
  const memP = (v?.memoria_preco ?? null) as { faixa_participacoes?: FaixaParticipacao | null } | null;
  const faixa = memP?.faixa_participacoes ? (LABEL_FAIXA[memP.faixa_participacoes] ?? memP.faixa_participacoes) : null;
  const de = ((v as (VeiculoCompleto & { dados_estoque?: Record<string, unknown> | null }) | null)?.dados_estoque) ?? {};
  const txt = (nomes: string[]) => { const x = lerCampo(de, nomes); return x == null || x === "" ? null : String(x); };
  const fmt = (n: number | null | undefined) => n == null ? "—" : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  return (
    <Sheet open={!!v} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        {v && <>
          <SheetHeader><SheetTitle className="font-mono">{v.placa} · {v.modelo ?? ""}</SheetTitle></SheetHeader>
          <div className="space-y-5 mt-4">
            <Secao titulo="Dados do veículo">
              <Item k="Placa" v={v.placa} />
              <Item k="Marca" v={txt(["Marca"])} />
              <Item k="Modelo" v={v.modelo} />
              <Item k="Ano fab/mod" v={txt(["Fab/Mod"]) ?? v.ano_modelo} />
              <Item k="KM" v={numero(v.km)} />
              <Item k="Cor" v={v.cor} />
              <Item k="Regional" v={v.regional} />
              <Item k="Filial" v={v.loja} />
              <Item k="Dias em estoque" v={numero(v.dias_estoque)} />
              <Item k="Status do estoque" v={v.status_estoque} />
              <Item k="Custo" v={moeda(v.custo_total)} />
              <Item k="FIPE" v={moeda(v.fipe)} />
            </Secao>
            <Secao titulo="Classificação">
              <Item k="Classe" v={v.classificacao_atual ? <Badge variant="outline">{v.classificacao_atual}</Badge> : "Pendente"} />
              <Item k="Nota final" v={fmt(v.pontuacao_atual)} />
              {inds.map((i) => <Item key={i.campo} k={i.campo} v={i.pontos == null ? (i.pendencia ?? "—") : `${fmt(i.pontos)} pts`} />)}
            </Secao>
            <Secao titulo="Sugestão de anúncio">
              <Item k="Status AA" v={v.status_atual ? <StatusBadge status={v.status_atual} /> : "—"} />
              <Item k="Participações atuais" v={v.participacoes_invalida ? "Inválida na planilha" : numero(v.participacoes_atuais)} />
              <Item k="Faixa da régua" v={faixa} />
              <Item k="Valor sugerido" v={moeda(v.preco_sugerido_atual)} />
              <Item k="Valor anunciado AA" v={v.valor_anunciado_aa ? moeda(v.valor_anunciado_aa) : ""} />
              <Item k="Ação recomendada" v={v.acao_origem} />
              <Item k="Situação da aprovação" v={v.situacao_preco} />
              <Item k="Valor aprovado" v={moeda(v.preco_aprovado_atual)} />
              <Item k="Aprovado por" v={v.aprovado_por_nome ? `${v.aprovado_por_nome} · ${dataHora(v.aprovado_em)}` : "—"} />
              {(v.alertas_ativos ?? []).map((a) => <Alerta key={a.id} a={a} />)}
            </Secao>
          </div>
        </>}
      </SheetContent>
    </Sheet>
  );
}
