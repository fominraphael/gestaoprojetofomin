import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface MultiSelectProps {
  label: string;
  opcoes: string[];
  valor: string[];
  onChange: (v: string[]) => void;
}

/** Seleção múltipla com busca, usada nos filtros do REPASSE. */
export function MultiSelect({ label, opcoes, valor, onChange }: MultiSelectProps) {
  const [busca, setBusca] = useState("");
  const visiveis = useMemo(
    () => opcoes.filter((o) => o.toLowerCase().includes(busca.toLowerCase())),
    [opcoes, busca],
  );
  const alternar = (o: string) => onChange(valor.includes(o) ? valor.filter((x) => x !== o) : [...valor, o]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 justify-between gap-2">
          <span className="truncate">{label}{valor.length > 0 && ` (${valor.length})`}</span>
          <ChevronDown className="h-4 w-4 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-2" align="start">
        <Input placeholder="Buscar…" value={busca} onChange={(e) => setBusca(e.target.value)} className="h-8 mb-2" />
        <div className="max-h-64 overflow-y-auto space-y-1">
          {visiveis.length === 0 && <p className="text-xs text-muted-foreground p-2">Nenhuma opção</p>}
          {visiveis.map((o) => (
            <label key={o} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer">
              <Checkbox checked={valor.includes(o)} onCheckedChange={() => alternar(o)} />
              <span className="truncate">{o}</span>
            </label>
          ))}
        </div>
        {valor.length > 0 && (
          <Button variant="ghost" size="sm" className="w-full mt-2 h-7" onClick={() => onChange([])}>Limpar</Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
