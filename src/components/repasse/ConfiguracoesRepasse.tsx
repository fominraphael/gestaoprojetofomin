import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { recalcularEstrategia } from "@/lib/repasse-dados";
import { nivelQuery } from "./RepasseTabela";

function PerfisModulo() {
  const qc = useQueryClient();
  const usuarios = useQuery({
    queryKey: ["repasse", "usuarios"],
    queryFn: async () => { const { data, error } = await supabase.rpc("repasse_listar_usuarios"); if (error) throw error; return data; },
  });
  const salvar = useMutation({
    mutationFn: async ({ id, perfil }: { id: string; perfil: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("repasse_perfis").upsert({ user_id: id, perfil, atualizado_por: u.user?.id ?? null, atualizado_em: new Date().toISOString() });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["repasse", "usuarios"] }); toast.success("Perfil atualizado"); },
    onError: () => toast.error("Não foi possível alterar o perfil"),
  });
  return (
    <div className="space-y-1">
      {(usuarios.data ?? []).map((u) => (
        <div key={u.user_id} className="flex items-center justify-between gap-2 border-b border-border py-1 text-sm">
          <span>{u.nome}</span>
          <Select value={u.perfil} onValueChange={(p) => salvar.mutate({ id: u.user_id, perfil: p })}>
            <SelectTrigger className="w-44 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="visualizador">Visualizador</SelectItem><SelectItem value="operador">Operador</SelectItem>
              <SelectItem value="gestor">Gestor</SelectItem><SelectItem value="administrador">Administrador</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ))}
      {usuarios.data?.length === 0 && <p className="text-sm text-muted-foreground">Nenhum usuário com acesso ao módulo. Libere o módulo em Usuários.</p>}
    </div>
  );
}

export function ConfiguracoesRepasse() {
  const qc = useQueryClient();
  const nivel = useQuery(nivelQuery).data ?? 0;
  const recalc = useMutation({
    mutationFn: recalcularEstrategia,
    onSuccess: (n) => { qc.invalidateQueries({ queryKey: ["repasse"] }); toast.success(`${n.total} veículo(s) reprocessados · ${n.falhas.length} com erro`); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (nivel < 4) return <p className="text-sm text-muted-foreground">Somente Administrador do módulo configura permissões.</p>;
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="text-base">Classificação e preço inicial</CardTitle>
          <CardDescription>Indicadores, pontuação mínima de cada classe e régua de leilões são configurados em Matriz e Régua.</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link to="/repasse/matriz">Abrir Matriz e Régua</Link></Button>
          <Button onClick={() => recalc.mutate()} disabled={recalc.isPending}>{recalc.isPending ? "Recalculando…" : "Recalcular classificação do estoque"}</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Perfis do módulo</CardTitle>
          <CardDescription>Visualizador consulta · Operador marca anunciado · Gestor aprova preço e importa · Administrador configura.</CardDescription></CardHeader>
        <CardContent><PerfisModulo /></CardContent>
      </Card>
    </div>
  );
}
