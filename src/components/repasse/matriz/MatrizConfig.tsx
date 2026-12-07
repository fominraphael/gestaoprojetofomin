import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MAXIMOS, validarLimites, type ConfigMatriz, type FaixaPontos } from "@/lib/repasse-matriz";
import { salvarConfigMatriz } from "@/lib/repasse-matriz-dados";
import { MatrizPrevia } from "./MatrizPrevia";
import { MatrizSugeridas } from "./MatrizSugeridas";
import { configMatrizQuery, useMatriz } from "./useMatriz";

type ChaveInd = "lances" | "participacoes" | "vendas" | "fipe";
const INDICADORES: { id: ChaveInd; titulo: string; desc: string }[] = [
  { id: "lances", titulo: "Interesse — média de lances", desc: "Vendas e Lances › Média Lances (arredondada para cima)" },
  { id: "participacoes", titulo: "Velocidade — média de participações", desc: "Histórico AA › média de Qtd Avaliações por modelo" },
  { id: "vendas", titulo: "Atratividade — vendas totais", desc: "Vendas e Lances › Vendas Totais" },
  { id: "fipe", titulo: "Retenção de valor — % FIPE", desc: "Histórico FIPE › código + ano + faixa de 15 mil km" },
];
const num = (s: string): number | null => (s.trim() === "" ? null : Number(s.replace(",", ".")));
const SEM = "__nenhum";

function Faixas({ faixas, onChange, pode }: { faixas: FaixaPontos[]; onChange: (f: FaixaPontos[]) => void; pode: boolean }) {
  const set = (i: number, p: Partial<FaixaPontos>) => onChange(faixas.map((f, j) => (j === i ? { ...f, ...p } : f)));
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 text-xs text-muted-foreground"><span>Acima de (&gt;)</span><span>Até (≤)</span><span>Pontos</span><span /></div>
      {faixas.map((f, i) => (
        <div key={`${i}-${f.pontos}`} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
          <Input aria-label="Mínimo" placeholder="sem limite" defaultValue={f.min ?? ""} disabled={!pode} onBlur={(e) => set(i, { min: num(e.target.value) })} />
          <Input aria-label="Máximo" placeholder="sem limite" defaultValue={f.max ?? ""} disabled={!pode} onBlur={(e) => set(i, { max: num(e.target.value) })} />
          <Input aria-label="Pontos" defaultValue={f.pontos} disabled={!pode} onBlur={(e) => set(i, { pontos: num(e.target.value) ?? 0 })} />
          <Button variant="ghost" size="icon" aria-label="Remover faixa" disabled={!pode} onClick={() => onChange(faixas.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ))}
      <Button variant="outline" size="sm" disabled={!pode} onClick={() => onChange([...faixas, { min: null, max: null, pontos: 0 }])}><Plus className="h-4 w-4 mr-1" />Faixa</Button>
    </div>
  );
}

export function MatrizConfig({ pode }: { pode: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery(configMatrizQuery);
  const { lista, calcular } = useMatriz();
  const [cfg, setCfg] = useState<ConfigMatriz | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => { if (data) setCfg(data); }, [data]);
  const colunasEstoque = [...new Set(lista.flatMap((v) => Object.keys(v.dados_estoque ?? {})))].sort();
  const m = useMutation({
    mutationFn: (c: ConfigMatriz) => salvarConfigMatriz(c),
    onSuccess: (_r, c) => { setCfg(c); setVersao((n) => n + 1); toast.success("Configuração salva"); qc.invalidateQueries({ queryKey: ["repasse", "matriz", "config"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (!cfg || !data) return null;
  const erroLimites = validarLimites(cfg.limites_classes);
  return (
    <div className="space-y-4" key={versao}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground max-w-2xl">
          Convenção das faixas: “Acima de X” é estritamente maior que X; o valor exato do limite fica na faixa de baixo. A média de lances é arredondada para cima antes de pontuar. Valor fora de todas as faixas (ex.: 0 lances) ou sem histórico fica como “Pendente de dados”, sem pontuação automática.
        </p>
        <MatrizSugeridas cfg={cfg} pode={pode} aplicando={m.isPending} onAplicar={(c) => m.mutate(c)} />
      </div>
      <MatrizPrevia rascunho={cfg} salva={data} calcular={calcular} />
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Pontos pendentes de decisão</CardTitle>
          <CardDescription>Enquanto não definidos, os veículos ficam como “Pendente de dados”.</CardDescription></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1"><Label>Estatística do % FIPE histórico</Label>
            <Select disabled={!pode} value={cfg.estatistica_fipe ?? SEM} onValueChange={(x) => setCfg({ ...cfg, estatistica_fipe: x === SEM ? null : (x as "media" | "mediana") })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={SEM}>Não definida</SelectItem><SelectItem value="media">Média</SelectItem><SelectItem value="mediana">Mediana</SelectItem></SelectContent>
            </Select></div>
          <div className="space-y-1"><Label>Coluna do estoque com participações atuais do veículo</Label>
            <Select disabled={!pode} value={cfg.campo_participacoes ?? SEM} onValueChange={(x) => setCfg({ ...cfg, campo_participacoes: x === SEM ? null : x })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value={SEM}>Não definida</SelectItem>{colunasEstoque.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select></div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {INDICADORES.map((ind) => (
          <Card key={ind.id}>
            <CardHeader className="pb-2"><CardTitle className="text-base">{ind.titulo} (até {MAXIMOS[ind.id]} pts)</CardTitle><CardDescription>{ind.desc}</CardDescription></CardHeader>
            <CardContent><Faixas pode={pode} faixas={cfg[ind.id]} onChange={(f) => setCfg({ ...cfg, [ind.id]: f })} /></CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Pontuação mínima por classe</CardTitle>
          <CardDescription>Nota total de 0 a 100. A nota igual ao mínimo entra na classe. Abaixo do mínimo de C, o veículo fica D.</CardDescription></CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {(["A", "B", "C"] as const).map((c) => (
              <div key={c} className="space-y-1"><Label htmlFor={`lim-${c}`}>Classe {c} a partir de</Label>
                <Input id={`lim-${c}`} inputMode="decimal" disabled={!pode} defaultValue={cfg.limites_classes[c]}
                  onBlur={(e) => setCfg({ ...cfg, limites_classes: { ...cfg.limites_classes, [c]: num(e.target.value) ?? Number.NaN } })} /></div>
            ))}
            <div className="space-y-1"><Label>Classe D</Label><p className="h-9 flex items-center text-sm text-muted-foreground">abaixo de {cfg.limites_classes.C}</p></div>
          </div>
          {erroLimites && <p className="text-sm text-destructive" role="alert">{erroLimites}</p>}
        </CardContent>
      </Card>
      {pode && (
        <div className="flex gap-2">
          <Button onClick={() => m.mutate(cfg)} disabled={m.isPending || !!erroLimites}>{m.isPending ? "Salvando…" : "Salvar configuração"}</Button>
          <Button variant="outline" onClick={() => { if (data) setCfg(data); setVersao((n) => n + 1); }}>Cancelar</Button>
        </div>
      )}
    </div>
  );
}
