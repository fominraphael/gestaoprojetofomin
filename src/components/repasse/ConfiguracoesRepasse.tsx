import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { CLASSES, type ConfigClassificacao, type ConfigPreco } from "@/lib/repasse";
import { recalcularEstrategia } from "@/lib/repasse-dados";
import { dataHora } from "./formatos";
import { RegraClassificacaoForm } from "./RegraClassificacaoForm";
import { nivelQuery } from "./RepasseTabela";

const NENHUMA = "00000000-0000-0000-0000-000000000000";
type TipoRegra = "classificacao" | "preco";

function useRegras(tipo: TipoRegra) {
  return useQuery({
    queryKey: ["repasse", "regras", tipo],
    queryFn: async () => {
      const t = tipo === "classificacao" ? "repasse_regras_classificacao" : "repasse_regras_preco";
      const { data, error } = await supabase.from(t).select("*").order("versao", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

function VersoesRegra({ tipo }: { tipo: TipoRegra }) {
  const qc = useQueryClient();
  const regras = useRegras(tipo);
  const ativar = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.rpc("repasse_definir_regra_ativa", { _tipo: tipo, _id: id }); if (error) throw new Error(error.message); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["repasse", "regras"] }); toast.success("Regra vigente atualizada. Use Recalcular para aplicar."); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <div className="space-y-1 text-sm">
      {(regras.data ?? []).map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-2 border-b border-border py-1">
          <span>v{r.versao} · {r.nome} <span className="text-muted-foreground">· {r.criado_por_nome ?? "—"} · {dataHora(r.criado_em)}</span></span>
          {r.ativo ? <Badge>Ativa</Badge> : <Button size="sm" variant="ghost" onClick={() => ativar.mutate(r.id)}>Ativar</Button>}
        </div>
      ))}
      {regras.data?.length === 0 && <p className="text-muted-foreground">Nenhuma versão cadastrada — cálculo desativado.</p>}
      {regras.data?.some((r) => r.ativo) && <Button size="sm" variant="outline" onClick={() => ativar.mutate(NENHUMA)}>Desativar regra</Button>}
    </div>
  );
}

function useSalvarRegra(tipo: TipoRegra) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: { nome: string; cfg: ConfigClassificacao | ConfigPreco; ativar: boolean }) => {
      const { error } = await supabase.rpc("repasse_salvar_regra", { _tipo: tipo, _nome: p.nome, _configuracao: p.cfg as never, _ativar: p.ativar });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["repasse", "regras"] }); toast.success("Nova versão salva"); },
    onError: (e: Error) => toast.error(e.message),
  });
}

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
  const [nomeC, setNomeC] = useState("");
  const [cfgC, setCfgC] = useState<ConfigClassificacao>({ indicadores: [], limites: { A: 0, B: 0, C: 0, D: 0 } });
  const [nomeP, setNomeP] = useState("");
  const [cfgP, setCfgP] = useState<ConfigPreco>({ base: "fipe", percentuais: {} });
  const salvarC = useSalvarRegra("classificacao");
  const salvarP = useSalvarRegra("preco");
  const recalc = useMutation({
    mutationFn: recalcularEstrategia,
    onSuccess: (n) => { qc.invalidateQueries({ queryKey: ["repasse"] }); toast.success(`${n} veículo(s) recalculados`); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (nivel < 4) return <p className="text-sm text-muted-foreground">Somente Administrador do módulo configura regras e permissões.</p>;
  return (
    <div className="space-y-6">
      <div className="flex justify-end"><Button onClick={() => recalc.mutate()} disabled={recalc.isPending}>{recalc.isPending ? "Recalculando…" : "Recalcular classificação e preço"}</Button></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Classificação A/B/C/D</CardTitle>
            <CardDescription>Indicadores, pesos e faixas ainda não definidos — enquanto não houver regra ativa, os veículos ficam sem classe. A classificação da planilha é ignorada.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <VersoesRegra tipo="classificacao" />
            <Input placeholder="Nome da nova versão" value={nomeC} onChange={(e) => setNomeC(e.target.value)} />
            <RegraClassificacaoForm cfg={cfgC} onChange={setCfgC} />
            <div className="flex gap-2">
              <Button variant="outline" disabled={!nomeC || salvarC.isPending} onClick={() => salvarC.mutate({ nome: nomeC, cfg: cfgC, ativar: false })}>Salvar versão</Button>
              <Button disabled={!nomeC || cfgC.indicadores.length === 0 || salvarC.isPending} onClick={() => salvarC.mutate({ nome: nomeC, cfg: cfgC, ativar: true })}>Salvar e ativar</Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Preço inicial sugerido</CardTitle>
            <CardDescription>Fórmula provisória: percentual de uma base por classe, arredondado para final R$ 500. Sem regra ativa, não há cálculo.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <VersoesRegra tipo="preco" />
            <Input placeholder="Nome da nova versão" value={nomeP} onChange={(e) => setNomeP(e.target.value)} />
            <Select value={cfgP.base} onValueChange={(b) => setCfgP({ ...cfgP, base: b as ConfigPreco["base"] })}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="fipe">FIPE</SelectItem><SelectItem value="custo_total">Custo total</SelectItem><SelectItem value="valor_anunciado">Valor anunciado</SelectItem></SelectContent>
            </Select>
            <div className="flex flex-wrap gap-3 text-sm">
              {CLASSES.map((c) => (
                <label key={c} className="flex items-center gap-1">{c} %
                  <Input type="number" className="w-20 h-8" value={cfgP.percentuais[c] ?? ""} onChange={(e) => setCfgP({ ...cfgP, percentuais: { ...cfgP.percentuais, [c]: e.target.value === "" ? undefined : Number(e.target.value) } })} />
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" disabled={!nomeP || salvarP.isPending} onClick={() => salvarP.mutate({ nome: nomeP, cfg: cfgP, ativar: false })}>Salvar versão</Button>
              <Button disabled={!nomeP || salvarP.isPending} onClick={() => salvarP.mutate({ nome: nomeP, cfg: cfgP, ativar: true })}>Salvar e ativar</Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Perfis do módulo</CardTitle>
          <CardDescription>Visualizador consulta · Operador marca anunciado · Gestor aprova preço e importa · Administrador configura.</CardDescription></CardHeader>
        <CardContent><PerfisModulo /></CardContent>
      </Card>
    </div>
  );
}
