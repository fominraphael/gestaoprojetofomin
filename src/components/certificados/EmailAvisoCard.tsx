import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { emailValido } from "@/lib/certificados";
import { emailAvisoQuery, salvarEmailAviso } from "./dados";

export function EmailAvisoCard() {
  const qc = useQueryClient();
  const { data: salvo, isLoading } = useQuery(emailAvisoQuery);
  const [email, setEmail] = useState("");

  // Sincroniza o campo com o valor vindo do servidor (estado externo).
  useEffect(() => {
    if (salvo !== undefined) setEmail(salvo);
  }, [salvo]);

  const mutacao = useMutation({
    mutationFn: salvarEmailAviso,
    onSuccess: () => {
      toast.success("E-mail de aviso atualizado");
      void qc.invalidateQueries({ queryKey: emailAvisoQuery.queryKey });
    },
    onError: (e: Error) => toast.error(`Não foi possível salvar: ${e.message}`),
  });

  const valido = emailValido(email);
  const alterado = email.trim() !== (salvo ?? "");

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Mail className="h-4 w-4 text-primary" aria-hidden /> E-mail de aviso
        </CardTitle>
        <CardDescription>
          Recebe um aviso por dia, às 8h, com todos os certificados ativos vencidos ou vencendo hoje.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-9 w-full max-w-xl" />
        ) : (
          <form
            className="flex flex-col gap-2 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              if (valido) mutacao.mutate(email);
            }}
          >
            <div className="flex-1 max-w-xl space-y-1">
              <Label htmlFor="email-aviso">Destinatário</Label>
              <Input
                id="email-aviso"
                type="email"
                value={email}
                maxLength={255}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={email.length > 0 && !valido}
                placeholder="nome@empresa.com.br"
              />
            </div>
            <Button type="submit" disabled={!valido || !alterado || mutacao.isPending}>
              <Save className="h-4 w-4" aria-hidden /> Salvar
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
