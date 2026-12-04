import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CAMPOS_INDICADOR, CLASSES, type CampoIndicador, type ConfigClassificacao } from "@/lib/repasse";

const n = (s: string) => (s === "" ? null : Number(s));

export function RegraClassificacaoForm({ cfg, onChange }: { cfg: ConfigClassificacao; onChange: (c: ConfigClassificacao) => void }) {
  const setInd = (i: number, patch: Partial<ConfigClassificacao["indicadores"][number]>) =>
    onChange({ ...cfg, indicadores: cfg.indicadores.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  return (
    <div className="space-y-3">
      {cfg.indicadores.map((ind, i) => (
        <div key={`ind-${i}`} className="rounded border border-border p-3 space-y-2">
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={ind.campo} onValueChange={(v) => setInd(i, { campo: v as CampoIndicador })}>
              <SelectTrigger className="w-48 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>{CAMPOS_INDICADOR.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">Peso</span>
            <Input type="number" className="w-24 h-9" value={ind.peso} onChange={(e) => setInd(i, { peso: Number(e.target.value) })} aria-label="Peso" />
            <Button variant="ghost" size="icon" onClick={() => onChange({ ...cfg, indicadores: cfg.indicadores.filter((_, j) => j !== i) })} aria-label="Remover indicador"><Trash2 className="h-4 w-4" /></Button>
          </div>
          {ind.faixas.map((f, k) => (
            <div key={`f-${i}-${k}`} className="flex gap-2 items-center text-sm">
              <Input type="number" className="w-28 h-8" placeholder="mín." value={f.min ?? ""} onChange={(e) => setInd(i, { faixas: ind.faixas.map((x, m) => (m === k ? { ...x, min: n(e.target.value) } : x)) })} aria-label="Mínimo" />
              <Input type="number" className="w-28 h-8" placeholder="máx." value={f.max ?? ""} onChange={(e) => setInd(i, { faixas: ind.faixas.map((x, m) => (m === k ? { ...x, max: n(e.target.value) } : x)) })} aria-label="Máximo" />
              <Input type="number" className="w-24 h-8" placeholder="pontos" value={f.pontos} onChange={(e) => setInd(i, { faixas: ind.faixas.map((x, m) => (m === k ? { ...x, pontos: Number(e.target.value) } : x)) })} aria-label="Pontos" />
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setInd(i, { faixas: ind.faixas.filter((_, m) => m !== k) })} aria-label="Remover faixa"><Trash2 className="h-3 w-3" /></Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => setInd(i, { faixas: [...ind.faixas, { min: null, max: null, pontos: 0 }] })}><Plus className="h-3 w-3 mr-1" />Faixa</Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => onChange({ ...cfg, indicadores: [...cfg.indicadores, { campo: "dias_estoque", peso: 1, faixas: [] }] })}><Plus className="h-4 w-4 mr-1" />Indicador</Button>
      <div className="flex flex-wrap gap-3 items-center text-sm">
        <span className="text-muted-foreground">Pontuação mínima:</span>
        {CLASSES.map((c) => (
          <label key={c} className="flex items-center gap-1">{c}
            <Input type="number" className="w-20 h-8" value={cfg.limites[c]} onChange={(e) => onChange({ ...cfg, limites: { ...cfg.limites, [c]: Number(e.target.value) } })} />
          </label>
        ))}
      </div>
    </div>
  );
}
