import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getNivelRepasse, LABEL_FALHA, recalcularEstrategia, type ResumoReprocessamento } from "@/lib/repasse-dados";

const dh = (s: string) => new Date(s).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

/** Botão "Reprocessar estoque": reaplica classificação e depois preço a todo o estoque atual. */
export function ReprocessarEstoque() {
  const qc = useQueryClient();
  const nivel = useQuery({ queryKey: ["repasse", "nivel"], queryFn: getNivelRepasse }).data ?? 0;
  const [confirmar, setConfirmar] = useState(false);
  const [resumo, setResumo] = useState<ResumoReprocessamento | null>(null);
  const m = useMutation({
    mutationFn: recalcularEstrategia,
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["repasse"] }); setResumo(r); },
    onError: (e: Error) => toast.error(`Reprocessamento falhou: ${e.message}`),
  });
  if (nivel < 3) return null;
  const linhas: [string, number][] = resumo ? [
    ["Veículos processados", resumo.total], ["Classificações completas", resumo.completas],
    ["Redistribuídas (sem % FIPE)", resumo.redistribuidas], ["Não calculadas", resumo.nao_calculadas],
    ["Classificações alteradas", resumo.classes_alteradas], ["Preços sugeridos gerados", resumo.precos_gerados],
    ["Preços sugeridos atualizados", resumo.precos_atualizados], ["Preços aprovados preservados", resumo.aprovados_preservados],
    ["Preços não calculados", resumo.precos_nao_calculados],
  ] : [];
  return (
    <>
      <Button onClick={() => setConfirmar(true)} disabled={m.isPending}>
        <RefreshCw className={`h-4 w-4 mr-1 ${m.isPending ? "animate-spin" : ""}`} />
        {m.isPending ? "Reprocessando… (em andamento)" : "Reprocessar estoque"}
      </Button>
      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reprocessar estoque</AlertDialogTitle>
            <AlertDialogDescription>Reprocessar os veículos do estoque atual com as regras ativas de classificação e preço? Preços já aprovados não serão sobrescritos.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (!m.isPending) m.mutate(); }}>Reprocessar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Dialog open={!!resumo} onOpenChange={(o) => !o && setResumo(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {resumo && (<>
            <DialogHeader><DialogTitle className="flex items-center gap-2">Resultado do reprocessamento
              <Badge variant={resumo.status === "concluido" ? "outline" : "destructive"}>{resumo.status === "concluido" ? "Concluído" : "Concluído com erros"}</Badge>
            </DialogTitle></DialogHeader>
            <p className="text-sm text-muted-foreground">{dh(resumo.concluido_em)} · Regras: {resumo.regras}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {linhas.map(([k, v]) => (
                <div key={k} className="rounded-md border border-border p-2"><p className="text-xs text-muted-foreground">{k}</p><p className="text-lg font-semibold">{v}</p></div>
              ))}
            </div>
            {resumo.falhas.length > 0 && (
              <div className="space-y-1">
                <p className="font-medium text-sm">Placas com erro ({resumo.falhas.length})</p>
                <div className="max-h-72 overflow-y-auto border border-border rounded-md">
                  <table className="w-full text-xs">
                    <thead className="bg-muted text-left"><tr><th className="p-1">Placa</th><th className="p-1">Motivo</th><th className="p-1">Detalhe</th></tr></thead>
                    <tbody>{resumo.falhas.map((f) => (
                      <tr key={f.placa} className="border-t border-border align-top"><td className="p-1 font-mono">{f.placa}</td><td className="p-1">{LABEL_FALHA[f.tipo]}</td><td className="p-1 text-muted-foreground">{f.detalhe}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
                <p className="text-xs text-muted-foreground">A lista também fica disponível em Inconsistências.</p>
              </div>
            )}
          </>)}
        </DialogContent>
      </Dialog>
    </>
  );
}
