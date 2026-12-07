import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ACOES, LABEL_FAIXA, MAXIMOS } from "@/lib/repasse-matriz";
import { moeda, numero } from "../formatos";
import type { VeiculoComMatriz } from "./useMatriz";

const LINHAS = [
  { k: "lances", t: "Média de lances" }, { k: "participacoes", t: "Média de participações (modelo)" },
  { k: "vendas", t: "Vendas totais" }, { k: "fipe", t: "% FIPE histórico" },
] as const;

export function MatrizDetalhe({ v, onClose }: { v: VeiculoComMatriz | null; onClose: () => void }) {
  const m = v?.matriz;
  return (
    <Dialog open={!!v} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {v && m && (<>
          <DialogHeader><DialogTitle>{v.placa} · {v.modelo ?? "—"}</DialogTitle></DialogHeader>
          <div className="text-sm space-y-4">
            <p className="text-muted-foreground">FIPE {v.codigo_fipe ?? "—"} · Ano {v.ano_modelo ?? "—"} · {numero(v.km)} km</p>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground"><th>Indicador</th><th className="text-right">Valor</th><th className="text-right">Pontos</th></tr></thead>
              <tbody>
                {LINHAS.map((l) => {
                  const i = m[l.k];
                  return (
                    <tr key={l.k} className="border-t border-border">
                      <td className="py-1">{l.t}{i.amostra != null && <span className="text-xs text-muted-foreground"> ({i.amostra} vendas)</span>}
                        {i.pendencia && <div className="text-xs text-destructive">{i.pendencia}</div>}</td>
                      <td className="text-right">{i.valor == null ? "—" : i.valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}{l.k === "fipe" && i.valor != null ? "%" : ""}</td>
                      <td className="text-right">{i.pontos ?? "—"} / {MAXIMOS[l.k]}</td>
                    </tr>
                  );
                })}
                <tr className="border-t border-border font-semibold"><td className="py-1">Índice final</td><td /><td className="text-right">{m.nota == null ? "—" : m.nota.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}{m.situacao === "REDISTRIBUIDA" && <span className="text-xs font-normal text-muted-foreground"> (redistribuída sem % FIPE: {m.nota_base} × 100/75)</span>} {m.classe && <Badge variant="outline">{m.classe}</Badge>}</td></tr>
              </tbody>
            </table>
            <div className="space-y-1">
              <p className="font-medium">Régua de leilão</p>
              <p>Participações atuais: {m.participacoes_atuais ?? "—"} · Faixa: {m.faixa ? LABEL_FAIXA[m.faixa] : "—"}</p>
              <p>Custo {moeda(v.custo_total)} × (1 + {m.regra?.perc_custo ?? "?"}%) = {moeda(m.preco_calculado)}</p>
              <p>FIPE {moeda(v.fipe)} × {m.regra?.teto_fipe ?? "?"}% = {moeda(m.teto)}</p>
              <p className="font-semibold">Preço inicial sugerido: {moeda(m.preco_sugerido)}</p>
              {m.regra?.reducao != null && <p className="text-xs text-muted-foreground">% redução configurado: {m.regra.reducao}% (usado no fluxo de Revalidação, não no preço inicial)</p>}
              {[...m.pendencias_preco, ...m.alertas].map((p) => <p key={p} className="text-xs text-destructive">{p}</p>)}
            </div>
            <div className="space-y-1">
              <p className="font-medium">Ações previstas</p>
              {m.regra?.acoes.length ? <div className="flex flex-wrap gap-1">{m.regra.acoes.map((a) => <Badge key={a} variant="secondary">{ACOES.find((x) => x.id === a)?.label ?? a}</Badge>)}</div>
                : <p className="text-muted-foreground">Nenhuma</p>}
            </div>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  );
}
