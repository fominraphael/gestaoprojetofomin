import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { terminaEm500 } from "@/lib/repasse";
import { dataHora, moeda } from "./formatos";
import { MultiSelect } from "./MultiSelect";
import { veiculosQuery } from "./RepasseTabela";

const TIPOS: Record<string, string> = {
  placa_invalida: "Placa inválida", placa_duplicada: "Placa duplicada no estoque", bases_conflitantes: "Bases conflitantes",
  auxiliar_sem_estoque: "Placa auxiliar fora do estoque", campo_obrigatorio: "Campo obrigatório ausente",
  preco_fora_padrao: "Preço fora do padrão 500", falha_calculo: "Falha no cálculo", chassi_divergente: "Placa/chassi divergente",
};

export function Inconsistencias() {
  const inc = useQuery({
    queryKey: ["repasse", "inconsistencias"],
    queryFn: async () => {
      const { data, error } = await supabase.from("repasse_inconsistencias").select("*").order("criado_em", { ascending: false }).limit(5000);
      if (error) throw error;
      return data;
    },
  });
  const veic = useQuery(veiculosQuery);
  const [tipos, setTipos] = useState<string[]>([]);
  const linhas = useMemo(() => {
    const precos = (veic.data ?? []).flatMap((v) =>
      [v.preco_sugerido_atual, v.preco_aprovado_atual].filter((p): p is number => p != null && !terminaEm500(p))
        .map((p) => ({ id: `p-${v.id}-${p}`, tipo: "preco_fora_padrao", tipo_base: "estoque", placa: v.placa, detalhe: `Valor ${moeda(p)}`, criado_em: v.atualizado_em })));
    const todas = [...(inc.data ?? []), ...precos];
    return tipos.length ? todas.filter((l) => tipos.includes(TIPOS[l.tipo] ?? l.tipo)) : todas;
  }, [inc.data, veic.data, tipos]);
  if (inc.isLoading) return <Skeleton className="h-40 w-full" />;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <MultiSelect label="Tipo" opcoes={Object.values(TIPOS)} valor={tipos} onChange={setTipos} />
        <span className="text-sm"><strong>{linhas.length}</strong> inconsistência(s)</span>
      </div>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>Tipo</TableHead><TableHead>Base</TableHead><TableHead>Placa</TableHead><TableHead>Detalhe</TableHead><TableHead>Registrado em</TableHead></TableRow></TableHeader>
          <TableBody>
            {linhas.slice(0, 1000).map((l) => (
              <TableRow key={l.id}>
                <TableCell>{TIPOS[l.tipo] ?? l.tipo}</TableCell><TableCell>{l.tipo_base ?? "—"}</TableCell>
                <TableCell className="font-mono">{l.placa ?? "—"}</TableCell><TableCell>{l.detalhe}</TableCell>
                <TableCell className="whitespace-nowrap">{dataHora(l.criado_em)}</TableCell>
              </TableRow>
            ))}
            {linhas.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">Nenhuma inconsistência.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
