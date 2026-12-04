import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ConfigMatriz } from "@/lib/repasse-matriz";
import type { VeiculoComMatriz } from "./useMatriz";

const GRUPOS = ["A", "B", "C", "D", "Pendente"] as const;
function contar(l: readonly VeiculoComMatriz[]) {
  const c: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, Pendente: 0 };
  for (const v of l) { const k = v.matriz.classe ?? "Pendente"; c[k] = (c[k] ?? 0) + 1; }
  return c;
}

/** Prévia: distribuição de classes com a configuração em edição vs. a salva. */
export function MatrizPrevia({ rascunho, salva, calcular }: { rascunho: ConfigMatriz; salva: ConfigMatriz; calcular: (c: ConfigMatriz) => VeiculoComMatriz[] }) {
  const antes = useMemo(() => contar(calcular(salva)), [calcular, salva]);
  const depois = useMemo(() => contar(calcular(rascunho)), [calcular, rascunho]);
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base">Prévia antes de salvar</CardTitle>
        <CardDescription>Veículos por classe com a configuração salva → com as alterações na tela.</CardDescription></CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
        {GRUPOS.map((g) => (
          <div key={g} className="rounded-md border border-border p-2 text-center">
            <p className="text-xs text-muted-foreground">{g === "Pendente" ? "Pendente de dados" : `Classe ${g}`}</p>
            <p className="font-semibold">{antes[g]} → {depois[g]}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
