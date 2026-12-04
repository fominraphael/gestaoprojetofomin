import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Columns3, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getPreferencia, salvarPreferencia } from "@/lib/repasse-dados";
import { COLUNAS, COLUNAS_PADRAO } from "./colunas";

const ORDEM_PADRAO = COLUNAS.map((c) => c.key);

/** Preferência de colunas salva por usuário e tela; colunas fixas ficam sempre visíveis e à esquerda. */
export function useColunas(tela: string) {
  const [visiveis, setVisiveis] = useState<string[]>(COLUNAS_PADRAO);
  const [ordem, setOrdem] = useState<string[]>(ORDEM_PADRAO);
  useEffect(() => {
    getPreferencia(tela).then((p) => {
      if (!p) return;
      const conhecidas = new Set(ORDEM_PADRAO);
      const o = p.ordem.filter((k) => conhecidas.has(k));
      setOrdem([...o, ...ORDEM_PADRAO.filter((k) => !o.includes(k))]);
      setVisiveis(p.visiveis.filter((k) => conhecidas.has(k)));
    }).catch(() => undefined);
  }, [tela]);
  const fixas = COLUNAS.filter((c) => c.fixa).map((c) => c.key);
  const ativas = [...fixas, ...ordem.filter((k) => !fixas.includes(k) && visiveis.includes(k))];
  return { visiveis, ordem, ativas, setVisiveis, setOrdem };
}

export interface ConfigColunasProps {
  tela: string;
  visiveis: string[];
  ordem: string[];
  onAplicar: (visiveis: string[], ordem: string[]) => void;
}

export function ConfigColunas({ tela, visiveis, ordem, onAplicar }: ConfigColunasProps) {
  const [aberto, setAberto] = useState(false);
  const [vis, setVis] = useState(visiveis);
  const [ord, setOrd] = useState(ordem);
  useEffect(() => { if (aberto) { setVis(visiveis); setOrd(ordem); } }, [aberto, visiveis, ordem]);
  const mover = (i: number, d: -1 | 1) => {
    const n = [...ord]; const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j]!, n[i]!]; setOrd(n);
  };
  const salvar = async (v: string[], o: string[], padrao = false) => {
    try {
      await salvarPreferencia(tela, padrao ? null : { visiveis: v, ordem: o });
      onAplicar(v, o); setAberto(false); toast.success("Colunas salvas");
    } catch { toast.error("Não foi possível salvar as colunas"); }
  };
  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild><Button variant="outline" size="sm" className="h-9"><Columns3 className="h-4 w-4 mr-1" />Colunas</Button></DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Configurar colunas</DialogTitle></DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto space-y-1">
          {ord.map((k, i) => {
            const c = COLUNAS.find((x) => x.key === k);
            if (!c) return null;
            return (
              <div key={k} className="flex items-center gap-2 rounded border border-border px-2 py-1">
                {c.fixa ? <Lock className="h-4 w-4 text-muted-foreground" aria-label="Coluna fixa" /> : (
                  <Checkbox checked={vis.includes(k)} onCheckedChange={(on) => setVis(on ? [...vis, k] : vis.filter((x) => x !== k))} aria-label={`Exibir ${c.label}`} />
                )}
                <span className="flex-1 text-sm">{c.label}{c.fixa && <span className="text-xs text-muted-foreground"> · fixa</span>}</span>
                {!c.fixa && <>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => mover(i, -1)} aria-label="Subir"><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => mover(i, 1)} aria-label="Descer"><ArrowDown className="h-4 w-4" /></Button>
                </>}
              </div>
            );
          })}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => salvar(COLUNAS_PADRAO, ORDEM_PADRAO, true)}>Restaurar padrão</Button>
          <Button variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
          <Button onClick={() => salvar(vis, ord)}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
