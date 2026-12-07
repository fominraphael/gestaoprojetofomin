import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BASES_MATRIZ, type TipoBaseMatriz } from "@/lib/repasse-matriz";
import { importarBaseMatriz } from "@/lib/repasse-matriz-dados";
import { dataHora } from "../formatos";
import { importacoesMatrizQuery } from "./useMatriz";

function Area({ tipo, label, colunas, pode, ultima }: { tipo: TipoBaseMatriz; label: string; colunas: string; pode: boolean; ultima?: { importado_em: string; registros: number } }) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const m = useMutation({
    mutationFn: () => {
      if (!file) throw new Error("Selecione um arquivo");
      return importarBaseMatriz(tipo, file);
    },
    onSuccess: (r) => {
      toast.success(`${label} (aba ${r.aba}): ${r.registros} registros${r.periodo ? `, vendas de ${r.periodo.de.slice(0, 10).split("-").reverse().join("/")} a ${r.periodo.ate.slice(0, 10).split("-").reverse().join("/")}` : ""}${r.duplicados ? `, ${r.duplicados} duplicados` : ""}${r.erros.length ? `, ${r.erros.length} avisos/erros` : ""}`);
      setFile(null);
      qc.invalidateQueries({ queryKey: ["repasse", "matriz"] });
    },
    onError: (e: Error) => toast.error(`Falha: ${e.message}`),
  });
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{label}</CardTitle>
        <CardDescription>Colunas: {colunas}</CardDescription>
        <p className="text-xs text-muted-foreground">
          {ultima ? `Última carga: ${dataHora(ultima.importado_em)} · ${ultima.registros} registros` : "Nunca importada"}
        </p>
      </CardHeader>
      <CardContent className="space-y-2">
        <Input type="file" accept=".xlsx,.xls,.csv" disabled={!pode} aria-label={`Arquivo ${label}`} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <Button className="w-full" disabled={!pode || !file || m.isPending} onClick={() => m.mutate()}>
          <Upload className="h-4 w-4 mr-1" />{m.isPending ? "Processando…" : "Importar"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function MatrizImportar({ pode }: { pode: boolean }) {
  const hist = useQuery(importacoesMatrizQuery);
  const lista = hist.data ?? [];
  return (
    <div className="space-y-6">
      {!pode && <p className="text-sm text-muted-foreground">Somente Gestor ou Administrador pode importar bases.</p>}
      <p className="text-sm text-muted-foreground">
        Cada importação substitui apenas a base correspondente; o estoque não é alterado. Vendas e Lances: período de 45 dias já aplicado na origem (usada como enviada). Vendidos Base e % FIPE: o sistema considera só as vendas dos últimos 45 dias pela data da venda.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BASES_MATRIZ.map((b) => (
          <Area key={b.id} tipo={b.id} label={b.label} colunas={b.colunas} pode={pode} ultima={lista.find((i) => i.tipo === b.id)} />
        ))}
      </div>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Data/hora</TableHead><TableHead>Base</TableHead><TableHead>Arquivo</TableHead><TableHead>Usuário</TableHead>
            <TableHead className="text-right">Registros</TableHead><TableHead>Erros de leitura</TableHead><TableHead>Colunas do arquivo</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {lista.map((i) => {
              const erros = Array.isArray(i.erros) ? (i.erros as string[]) : [];
              return (
                <TableRow key={i.id}>
                  <TableCell className="whitespace-nowrap">{dataHora(i.importado_em)}</TableCell>
                  <TableCell>{BASES_MATRIZ.find((b) => b.id === i.tipo)?.label}</TableCell>
                  <TableCell className="max-w-48 truncate">{i.nome_arquivo}</TableCell>
                  <TableCell>{i.usuario_nome ?? "—"}</TableCell>
                  <TableCell className="text-right">{i.registros}</TableCell>
                  <TableCell title={erros.join("\n")}>{erros.length ? `${erros.length} (passe o mouse)` : "Nenhum"}</TableCell>
                  <TableCell className="max-w-64 truncate text-xs" title={i.colunas.join(", ")}>{i.colunas.join(", ")}</TableCell>
                </TableRow>
              );
            })}
            {lista.length === 0 && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-6">Nenhuma importação ainda.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
