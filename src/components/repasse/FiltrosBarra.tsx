import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CLASSES, SITUACOES_ANUNCIO, SITUACOES_PRECO, STATUS_LISTA, TIPOS_ALERTA, type FiltrosRepasse, FILTROS_VAZIOS } from "@/lib/repasse";
import { Checkbox } from "@/components/ui/checkbox";
import type { VeiculoCompleto } from "@/lib/repasse-dados";
import { MultiSelect } from "./MultiSelect";

const unicos = (l: (string | null)[]) => Array.from(new Set(l.map((x) => x ?? "—"))).sort((a, b) => a.localeCompare(b, "pt-BR"));

export interface FiltrosBarraProps { veiculos: VeiculoCompleto[]; f: FiltrosRepasse; onChange: (f: FiltrosRepasse) => void; /** Submenu À anunciar: só os valores que aparecem ali. */ ocultarAnuncio?: boolean }

export function FiltrosBarra({ veiculos, f, onChange, ocultarAnuncio }: FiltrosBarraProps) {
  const set = <K extends keyof FiltrosRepasse>(k: K, v: FiltrosRepasse[K]) => onChange({ ...f, [k]: v });
  const num = (s: string) => (s === "" ? null : Number(s));
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <Input className="h-9 w-56" placeholder="Placa, modelo ou chassi" value={f.busca} onChange={(e) => set("busca", e.target.value)} aria-label="Buscar" />
      <MultiSelect label="Regional" opcoes={unicos(veiculos.map((v) => v.regional))} valor={f.regional} onChange={(v) => set("regional", v)} />
      <MultiSelect label="Loja" opcoes={unicos(veiculos.map((v) => v.loja))} valor={f.loja} onChange={(v) => set("loja", v)} />
      <MultiSelect label="Classificação" opcoes={[...CLASSES, "—"]} valor={f.classe} onChange={(v) => set("classe", v)} />
      <MultiSelect label="Status AA" opcoes={[...STATUS_LISTA, "—"]} valor={f.status} onChange={(v) => set("status", v)} />
      <MultiSelect label="Status Estoque" opcoes={unicos(veiculos.map((v) => v.status_estoque))} valor={f.statusEstoque} onChange={(v) => set("statusEstoque", v)} />
      <MultiSelect label="Tipo de alerta" opcoes={TIPOS_ALERTA.map((t) => t.label)} valor={f.tipoAlerta.map((id) => TIPOS_ALERTA.find((t) => t.id === id)?.label ?? id)}
        onChange={(v) => set("tipoAlerta", v.map((l) => TIPOS_ALERTA.find((t) => t.label === l)?.id ?? l))} />
      <label className="flex items-center gap-1.5 text-sm"><Checkbox checked={f.comAlerta} onCheckedChange={(c) => set("comAlerta", c === true)} />Com alerta</label>
      <MultiSelect label="Modelo" opcoes={unicos(veiculos.map((v) => v.modelo))} valor={f.modelo} onChange={(v) => set("modelo", v)} />
      <MultiSelect label="Ano/Modelo" opcoes={unicos(veiculos.map((v) => v.ano_modelo))} valor={f.ano} onChange={(v) => set("ano", v)} />
      <MultiSelect label="Combustível" opcoes={unicos(veiculos.map((v) => v.combustivel))} valor={f.combustivel} onChange={(v) => set("combustivel", v)} />
      <MultiSelect label="Situação preço" opcoes={SITUACOES_PRECO} valor={f.situacaoPreco} onChange={(v) => set("situacaoPreco", v)} />
      <MultiSelect label="Situação anúncio" opcoes={ocultarAnuncio ? SITUACOES_ANUNCIO.filter((x) => x !== "NÃO ENVIADO") : SITUACOES_ANUNCIO} valor={f.situacaoAnuncio} onChange={(v) => set("situacaoAnuncio", v)} />
      <div className="flex items-center gap-1 text-sm">
        <span className="text-muted-foreground">Dias</span>
        <Input type="number" className="h-9 w-20" placeholder="de" value={f.diasMin ?? ""} onChange={(e) => set("diasMin", num(e.target.value))} aria-label="Dias mínimo" />
        <Input type="number" className="h-9 w-20" placeholder="até" value={f.diasMax ?? ""} onChange={(e) => set("diasMax", num(e.target.value))} aria-label="Dias máximo" />
      </div>
      <Button variant="ghost" size="sm" onClick={() => onChange(FILTROS_VAZIOS)}>Limpar filtros</Button>
    </div>
  );
}
