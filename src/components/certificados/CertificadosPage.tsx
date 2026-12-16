import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { certificadosParaAvisar, hojeSaoPaulo, type Certificado } from "@/lib/certificados";
import { CertificadoDialog } from "./CertificadoDialog";
import { CertificadosTabela } from "./CertificadosTabela";
import { EmailAvisoCard } from "./EmailAvisoCard";
import { certificadosQuery, definirAtivo, excluirCertificado, salvarCertificado, type CertificadoForm } from "./dados";

type Edicao = { certificado: Certificado | null } | null;

export function CertificadosPage() {
  const qc = useQueryClient();
  const { data = [], isLoading, error } = useQuery(certificadosQuery);
  const [busca, setBusca] = useState("");
  const [edicao, setEdicao] = useState<Edicao>(null);
  const [excluindo, setExcluindo] = useState<Certificado | null>(null);

  const recarregar = () => qc.invalidateQueries({ queryKey: certificadosQuery.queryKey });
  const aoFalhar = (e: Error) => toast.error(`Não foi possível salvar: ${e.message}`);

  const salvar = useMutation({
    mutationFn: (form: CertificadoForm) => salvarCertificado(edicao?.certificado?.id ?? null, form),
    onSuccess: () => { toast.success("Certificado salvo"); setEdicao(null); void recarregar(); },
    onError: aoFalhar,
  });
  const ativar = useMutation({
    mutationFn: ({ id, ativo }: { id: string; ativo: boolean }) => definirAtivo(id, ativo),
    onSuccess: () => void recarregar(),
    onError: aoFalhar,
  });
  const excluir = useMutation({
    mutationFn: excluirCertificado,
    onSuccess: () => { toast.success("Certificado excluído"); setExcluindo(null); void recarregar(); },
    onError: aoFalhar,
  });

  // Estado derivado: calculado a cada render, sem efeito.
  const hoje = hojeSaoPaulo();
  const termo = busca.trim().toLowerCase();
  const digitos = termo.replace(/\D/g, "");
  const visiveis = termo
    ? data.filter((c) => c.loja.toLowerCase().includes(termo) || (digitos.length > 0 && c.cnpj.replace(/\D/g, "").includes(digitos)))
    : data;
  const vencidos = certificadosParaAvisar(data, hoje).length;

  return (
    <div className="p-4 md:p-6 space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Certificados digitais</h1>
          <p className="text-sm text-muted-foreground">
            {data.length} lojas cadastradas · {vencidos} com certificado vencido ou vencendo hoje
          </p>
        </div>
        <Button onClick={() => setEdicao({ certificado: null })}>
          <Plus className="h-4 w-4" aria-hidden /> Novo certificado
        </Button>
      </header>

      <EmailAvisoCard />

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
        <Input className="pl-8" placeholder="Buscar por loja ou CNPJ" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar por loja ou CNPJ" />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">Não foi possível carregar os certificados: {error.message}</p>
      ) : isLoading ? (
        <div className="space-y-2">{["a", "b", "c", "d", "e", "f"].map((k) => <Skeleton key={k} className="h-10 w-full" />)}</div>
      ) : (
        <CertificadosTabela
          certificados={visiveis}
          hoje={hoje}
          onEditar={(certificado) => setEdicao({ certificado })}
          onExcluir={setExcluindo}
          onAtivo={(c, ativo) => ativar.mutate({ id: c.id, ativo })}
        />
      )}

      {edicao && (
        <CertificadoDialog
          key={edicao.certificado?.id ?? "novo"}
          certificado={edicao.certificado}
          salvando={salvar.isPending}
          onFechar={() => setEdicao(null)}
          onSalvar={(form) => salvar.mutate(form)}
        />
      )}

      <AlertDialog open={excluindo !== null} onOpenChange={(aberto) => !aberto && setExcluindo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir certificado?</AlertDialogTitle>
            <AlertDialogDescription>
              {excluindo ? `${excluindo.loja} (${excluindo.cnpj}) será removido e deixará de gerar avisos.` : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => excluindo && excluir.mutate(excluindo.id)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
