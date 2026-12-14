import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { adicionarObservacao, excluirObservacao, getObservacoes } from "@/lib/repasse-dados";
import { dataHora } from "./formatos";

export interface ObservacoesBotaoProps { veiculoId: string; placa: string }

/** Ícone na linha que abre o histórico de observações do veículo (o mesmo nas duas listagens). */
export function ObservacoesBotao({ veiculoId, placa }: ObservacoesBotaoProps) {
  const [aberto, setAberto] = useState(false);
  return (
    <span onClick={(e) => e.stopPropagation()}>
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label={`Observações de ${placa}`} title="Observações"
        onClick={() => setAberto(true)}>
        <MessageSquareText className="h-4 w-4" />
      </Button>
      {aberto && <ObservacoesDialog veiculoId={veiculoId} placa={placa} onClose={() => setAberto(false)} />}
    </span>
  );
}

function ObservacoesDialog({ veiculoId, placa, onClose }: ObservacoesBotaoProps & { onClose: () => void }) {
  const qc = useQueryClient();
  const chave = ["repasse", "observacoes", veiculoId];
  const lista = useQuery({ queryKey: chave, queryFn: () => getObservacoes(veiculoId) });
  const [texto, setTexto] = useState("");
  const salvar = useMutation({
    mutationFn: () => adicionarObservacao(veiculoId, texto),
    onSuccess: () => { setTexto(""); toast.success("Observação salva"); qc.invalidateQueries({ queryKey: chave }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const excluir = useMutation({
    mutationFn: excluirObservacao,
    onSuccess: () => { toast.success("Observação excluída"); qc.invalidateQueries({ queryKey: chave }); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Observações — <span className="font-mono">{placa}</span></DialogTitle>
          <DialogDescription>Depois de salva, a observação não pode ser editada; apenas excluída.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} placeholder="Nova observação" aria-label="Nova observação" />
          <div className="flex justify-end">
            <Button size="sm" disabled={!texto.trim() || salvar.isPending} onClick={() => salvar.mutate()}>{salvar.isPending ? "Salvando…" : "Salvar"}</Button>
          </div>
        </div>
        <div className="max-h-72 overflow-y-auto space-y-2">
          {lista.isLoading && <p className="text-sm text-muted-foreground">Carregando…</p>}
          {lista.error && <p className="text-sm text-destructive">{(lista.error as Error).message}</p>}
          {lista.data?.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma observação para este veículo.</p>}
          {(lista.data ?? []).map((o) => (
            <div key={o.id} className="rounded-md border border-border p-2 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="whitespace-pre-wrap break-words flex-1">{o.texto}</p>
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label="Excluir observação" disabled={excluir.isPending}
                  onClick={() => { if (window.confirm("Excluir esta observação?")) excluir.mutate(o.id); }}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{o.usuario_nome ?? "—"} · {dataHora(o.criado_em)}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
