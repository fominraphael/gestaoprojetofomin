import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CLASSES } from "@/lib/repasse";
import { ACOES, FAIXAS_PARTICIPACAO, LABEL_FAIXA, type RegraRegua } from "@/lib/repasse-matriz";
import { salvarRegua } from "@/lib/repasse-matriz-dados";
import { reguaQuery } from "./useMatriz";

const num = (s: string): number | null => (s.trim() === "" ? null : Number(s.replace(",", ".")));

export function MatrizRegua({ pode }: { pode: boolean }) {
  const qc = useQueryClient();
  const { data } = useQuery(reguaQuery);
  const [regras, setRegras] = useState<RegraRegua[]>([]);
  const [versao, setVersao] = useState(0);
  useEffect(() => { if (data) setRegras(data); }, [data]);
  const m = useMutation({
    mutationFn: () => salvarRegua(regras),
    onSuccess: () => { toast.success("Régua salva"); qc.invalidateQueries({ queryKey: ["repasse", "matriz", "regua"] }); },
    onError: (e: Error) => toast.error(e.message),
  });
  const set = (r: RegraRegua, p: Partial<RegraRegua>) =>
    setRegras((l) => l.map((x) => (x.classe === r.classe && x.faixa === r.faixa ? { ...x, ...p } : x)));

  return (
    <div className="space-y-4" key={versao}>
      <p className="text-sm text-muted-foreground">
        Preço inicial = menor valor entre Custo × (1 + % sobre custo) e FIPE × % teto. A faixa usa as participações atuais do veículo. O % de redução fica registrado para o fluxo de Revalidação e não entra no preço inicial.
      </p>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Classe</TableHead><TableHead>Participações</TableHead><TableHead>% sobre custo</TableHead><TableHead>Teto % FIPE</TableHead><TableHead>% redução</TableHead>
            {ACOES.map((a) => <TableHead key={a.id} className="text-xs">{a.label}</TableHead>)}
          </TableRow></TableHeader>
          <TableBody>
            {CLASSES.flatMap((c) => FAIXAS_PARTICIPACAO.map((f) => {
              const r = regras.find((x) => x.classe === c && x.faixa === f);
              if (!r) return null;
              return (
                <TableRow key={`${c}-${f}`}>
                  <TableCell className="font-semibold">{c}</TableCell>
                  <TableCell className="whitespace-nowrap">{LABEL_FAIXA[f]}</TableCell>
                  {(["perc_custo", "teto_fipe", "reducao"] as const).map((k) => (
                    <TableCell key={k}><Input className="w-24" aria-label={`${k} ${c} ${f}`} placeholder="não definido" disabled={!pode}
                      defaultValue={r[k] ?? ""} onBlur={(e) => set(r, { [k]: num(e.target.value) })} /></TableCell>
                  ))}
                  {ACOES.map((a) => (
                    <TableCell key={a.id} className="text-center">
                      <Checkbox aria-label={`${a.label} ${c} ${f}`} disabled={!pode} checked={r.acoes.includes(a.id)}
                        onCheckedChange={(v) => set(r, { acoes: v ? [...r.acoes, a.id] : r.acoes.filter((x) => x !== a.id) })} />
                    </TableCell>
                  ))}
                </TableRow>
              );
            }))}
          </TableBody>
        </Table>
      </div>
      {pode && (
        <div className="flex gap-2">
          <Button onClick={() => m.mutate()} disabled={m.isPending}>{m.isPending ? "Salvando…" : "Salvar régua"}</Button>
          <Button variant="outline" onClick={() => { if (data) setRegras(data); setVersao((n) => n + 1); }}>Cancelar</Button>
        </div>
      )}
    </div>
  );
}
