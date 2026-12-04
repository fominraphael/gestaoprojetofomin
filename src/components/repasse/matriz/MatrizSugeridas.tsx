import { useState } from "react";
import { Wand2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { descreverFaixa, diferencasSugeridas, REGRAS_SUGERIDAS, type ConfigMatriz } from "@/lib/repasse-matriz";

const TITULO = { lances: "Interesse — lances", participacoes: "Velocidade — participações", vendas: "Atratividade — vendas", fipe: "Potencial — % FIPE" } as const;
const STATUS = { criar: "Será criado", alterar: "Substitui regra personalizada", igual: "Sem mudança" } as const;

/** Mostra o que muda antes de aplicar as regras sugeridas; nada é sobrescrito sem confirmação. */
export function MatrizSugeridas({ cfg, pode, aplicando, onAplicar }: { cfg: ConfigMatriz; pode: boolean; aplicando: boolean; onAplicar: (c: ConfigMatriz) => void }) {
  const [aberto, setAberto] = useState(false);
  const difs = diferencasSugeridas(cfg);
  const tudoIgual = difs.every((d) => d.status === "igual");
  const temRegras = difs.some((d) => d.antes.length > 0);
  return (
    <>
      <Button variant="outline" disabled={!pode || tudoIgual} onClick={() => setAberto(true)}>
        <Wand2 className="h-4 w-4 mr-1" />{temRegras ? "Restaurar regras sugeridas" : "Aplicar regras sugeridas"}
      </Button>
      <AlertDialog open={aberto} onOpenChange={setAberto}>
        <AlertDialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>Aplicar regras sugeridas</AlertDialogTitle>
            <AlertDialogDescription>Confira as faixas antes de confirmar. Origem das participações, estatística do % FIPE e a régua não mudam.</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {difs.map((d) => (
              <div key={d.chave} className="rounded-md border border-border p-3 space-y-2">
                <div className="flex items-center justify-between gap-2"><span className="font-medium">{TITULO[d.chave]}</span>
                  <Badge variant={d.status === "alterar" ? "destructive" : d.status === "criar" ? "default" : "secondary"}>{STATUS[d.status]}</Badge></div>
                {d.status === "alterar" && (
                  <div className="text-xs text-muted-foreground"><p className="font-medium">Atual:</p>
                    {d.antes.map((f) => <p key={`a${f.min}-${f.max}-${f.pontos}`}>{descreverFaixa(f)} → {f.pontos} pts</p>)}</div>
                )}
                <div className="text-xs"><p className="font-medium">{d.status === "igual" ? "Atual:" : "Sugerida:"}</p>
                  {d.depois.map((f) => <p key={`d${f.min}-${f.max}-${f.pontos}`}>{descreverFaixa(f)} → {f.pontos} pts</p>)}</div>
              </div>
            ))}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={aplicando} onClick={() => onAplicar({ ...cfg, ...REGRAS_SUGERIDAS })}>Confirmar e salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
