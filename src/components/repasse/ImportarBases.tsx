import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Upload } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { TIPOS_BASE, type TipoBase } from "@/lib/repasse";
import { excluirImportacao, importarBase } from "@/lib/repasse-dados";
import { dataHora } from "./formatos";
import { nivelQuery } from "./RepasseTabela";

const RESULTADO: Record<string, string> = { processado: "Processado", processado_com_alertas: "Processado com alertas", erro: "Erro", processando: "Processando" };

function AreaImportacao({ tipo, label, descricao, pode }: { tipo: TipoBase; label: string; descricao: string; pode: boolean }) {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [ref, setRef] = useState("");
  const m = useMutation({
    mutationFn: () => importarBase(tipo, file!, ref || null),
    onSuccess: (r) => { toast.success(`${label} importada`, r.avisos.length ? { description: r.avisos.join(" · ") } : undefined); setFile(null); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => { toast.error(`Falha: ${e.message}`); qc.invalidateQueries({ queryKey: ["repasse", "importacoes"] }); },
  });
  return (
    <Card>
      <CardHeader className="pb-2"><CardTitle className="text-base">{label}</CardTitle><CardDescription>{descricao}</CardDescription></CardHeader>
      <CardContent className="space-y-2">
        <Input type="file" accept=".xlsx,.xls,.csv" disabled={!pode} onChange={(e) => setFile(e.target.files?.[0] ?? null)} aria-label={`Arquivo ${label}`} />
        <div className="space-y-1"><Label htmlFor={`ref-${tipo}`} className="text-xs">Data de referência (opcional)</Label>
          <Input id={`ref-${tipo}`} type="date" value={ref} onChange={(e) => setRef(e.target.value)} disabled={!pode} /></div>
        <Button className="w-full" disabled={!pode || !file || m.isPending} onClick={() => m.mutate()}>
          <Upload className="h-4 w-4 mr-1" />{m.isPending ? "Processando…" : "Importar"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function ImportarBases() {
  const qc = useQueryClient();
  const nivel = useQuery(nivelQuery).data ?? 0;
  const [excluirId, setExcluirId] = useState<{ id: string; rotulo: string; estoque: boolean } | null>(null);
  const exc = useMutation({
    mutationFn: (id: string) => excluirImportacao(id),
    onSuccess: (r) => {
      toast.success("Importação excluída", { description: r.era_vigente
        ? `Visão atual reconstruída com as importações restantes${r.veiculos_removidos ? ` · ${r.veiculos_removidos} veículo(s) removido(s)` : ""}`
        : "Não era a importação vigente; os dados atuais foram recalculados" });
      qc.invalidateQueries({ queryKey: ["repasse"] });
    },
    onError: (e: Error) => toast.error(`Falha ao excluir: ${e.message}`),
    onSettled: () => setExcluirId(null),
  });
  const hist = useQuery({
    queryKey: ["repasse", "importacoes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("repasse_importacoes").select("*").order("iniciado_em", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
  });
  return (
    <div className="space-y-6">
      {nivel < 3 && <p className="text-sm text-muted-foreground">Somente Gestor ou Administrador pode importar bases.</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {TIPOS_BASE.map((t) => <AreaImportacao key={t.id} tipo={t.id} label={t.label} descricao={t.descricao} pode={nivel >= 3} />)}
      </div>
      <div>
        <h2 className="text-lg font-semibold mb-2">Histórico de importações</h2>
        <div className="rounded-md border border-border overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Data/hora</TableHead><TableHead>Base</TableHead><TableHead>Arquivo</TableHead><TableHead>Usuário</TableHead>
              <TableHead className="text-right">Linhas</TableHead><TableHead className="text-right">Válidas</TableHead>
              <TableHead className="text-right">Inválidas</TableHead><TableHead className="text-right">Duplicadas</TableHead>
              <TableHead>Referência</TableHead><TableHead>Resultado</TableHead><TableHead className="w-10"><span className="sr-only">Excluir</span></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {(hist.data ?? []).map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="whitespace-nowrap">{dataHora(i.iniciado_em)}</TableCell>
                  <TableCell>{TIPOS_BASE.find((t) => t.id === i.tipo_base)?.label}</TableCell>
                  <TableCell className="max-w-48 truncate">{i.nome_arquivo}</TableCell>
                  <TableCell>{i.usuario_nome ?? "—"}</TableCell>
                  <TableCell className="text-right">{i.linhas_lidas}</TableCell><TableCell className="text-right">{i.placas_validas}</TableCell>
                  <TableCell className="text-right">{i.placas_invalidas}</TableCell><TableCell className="text-right">{i.placas_duplicadas}</TableCell>
                  <TableCell>{i.data_referencia ?? "—"}</TableCell>
                  <TableCell title={Array.isArray(i.mensagens) ? (i.mensagens as string[]).join(" · ") : ""}>{RESULTADO[i.status_processamento] ?? i.status_processamento}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Excluir importação ${i.nome_arquivo}`} title="Excluir importação"
                      disabled={nivel < 1 || exc.isPending}
                      onClick={() => setExcluirId({ id: i.id, rotulo: `${TIPOS_BASE.find((t) => t.id === i.tipo_base)?.label ?? i.tipo_base} · ${i.nome_arquivo} · ${dataHora(i.iniciado_em)}`, estoque: i.tipo_base === "estoque" })}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {hist.data?.length === 0 && <TableRow><TableCell colSpan={11} className="text-center text-muted-foreground py-6">Nenhuma importação ainda.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>
      <AlertDialog open={!!excluirId} onOpenChange={(o) => { if (!o && !exc.isPending) setExcluirId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir esta importação?</AlertDialogTitle>
            <AlertDialogDescription>
              {excluirId?.rotulo}. Os dados trazidos por ela deixam de valer e a visão atual é recalculada com as importações restantes.
              Placas sem correspondência nas bases auxiliares restantes ficam com Status AA vazio.
              {excluirId?.estoque && " Veículos que saírem do estoque por esta exclusão serão apagados junto com classificação, preços aprovados, marcações de anúncio e observações."}
              {" "}Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={exc.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction disabled={exc.isPending} onClick={(e) => { e.preventDefault(); if (excluirId) exc.mutate(excluirId.id); }}>
              {exc.isPending ? "Excluindo…" : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
