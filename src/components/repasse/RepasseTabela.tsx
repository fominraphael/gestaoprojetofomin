import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CabecalhoOrdenavel, ResumoOrdenacao, useOrdenacao } from "@/components/OrdenacaoTabela";
import { ordenarLista } from "@/lib/ordenacao";
import { filtrarVeiculos, FILTROS_VAZIOS, noSubmenuAnunciar, statusAnuncioExibido, type FiltrosRepasse } from "@/lib/repasse";
import { aprovarLote, getNivelRepasse, getVeiculosRepasse, marcarAnunciado, type RecusaLote, type VeiculoCompleto } from "@/lib/repasse-dados";
import { cn } from "@/lib/utils";
import { colunaPorKey } from "./colunas";
import { ConfigColunas, useColunas } from "./ConfigColunas";
import { DetalheVeiculo } from "./DetalheVeiculo";
import { FiltrosBarra } from "./FiltrosBarra";
import { IndicadoresRepasse } from "./IndicadoresRepasse";
import { PrecoInline, valorDaLinha } from "./PrecoInline";

const POR_PAGINA = 50;
export const veiculosQuery = { queryKey: ["repasse", "veiculos"], queryFn: getVeiculosRepasse };
export const nivelQuery = { queryKey: ["repasse", "nivel"], queryFn: getNivelRepasse };

export function RepasseTabela({ modo }: { modo: "estoque" | "anunciar" }) {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery(veiculosQuery);
  const nivel = useQuery(nivelQuery).data ?? 0;
  const [f, setF] = useState<FiltrosRepasse>(FILTROS_VAZIOS);
  const [pagina, setPagina] = useState(0);
  const [selId, setSelId] = useState<string | null>(null);
  const tela = modo === "estoque" ? "estoque" : "a-anunciar";
  const cols = useColunas(tela);
  const ord = useOrdenacao(`repasse-${tela}`);
  const [edicoes, setEdicoes] = useState<Record<string, string>>({});
  const [selecao, setSelecao] = useState<Set<string>>(new Set());
  const [confirmar, setConfirmar] = useState(false);
  const [recusas, setRecusas] = useState<RecusaLote[] | null>(null);
  const podeAprovar = modo === "estoque" && nivel >= 3;

  const base = useMemo(
    () => (data ?? []).filter((v) => modo === "estoque" || noSubmenuAnunciar(v)),
    [data, modo],
  );
  const filtrados = useMemo(() => filtrarVeiculos(base, f), [base, f]);
  const ordenados = useMemo(
    () => ordenarLista(filtrados, ord.criterios, (v, k) => colunaPorKey(k)?.valor(v)),
    [filtrados, ord.criterios],
  );
  const totalPag = Math.max(1, Math.ceil(ordenados.length / POR_PAGINA));
  const pag = Math.min(pagina, totalPag - 1);
  const linhas = ordenados.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA);
  // "Selecionar todos os visíveis" respeita os filtros; só entram linhas ainda aprováveis.
  const aprovaveis = useMemo(() => ordenados.filter((v) => v.situacao_anuncio !== "ANUNCIADO"), [ordenados]);
  const selecionados = aprovaveis.filter((v) => selecao.has(v.id));
  const todosSel = aprovaveis.length > 0 && selecionados.length === aprovaveis.length;
  const totalAlertas = (data ?? []).reduce((n, v) => n + (v.alertas_ativos?.filter((a) => !a.ciente_em).length ?? 0), 0);
  const alternarSel = (id: string, on: boolean) => setSelecao((s0) => { const n = new Set(s0); if (on) n.add(id); else n.delete(id); return n; });
  const sel: VeiculoCompleto | null = (data ?? []).find((v) => v.id === selId) ?? null;

  const marcar = useMutation({
    mutationFn: marcarAnunciado,
    onSuccess: () => { toast.success("Marcado como anunciado"); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const lote = useMutation({
    mutationFn: () => aprovarLote(selecionados.map((v) => ({ id: v.id, placa: v.placa, preco: valorDaLinha(v, edicoes[v.id]) }))),
    onSuccess: (res) => {
      toast.success(`${res.aprovados} veículo(s) aprovado(s)`);
      setSelecao(new Set()); setEdicoes({});
      if (res.recusados.length) setRecusas(res.recusados);
      qc.invalidateQueries({ queryKey: ["repasse"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (error) return <p className="text-destructive text-sm">Erro ao carregar: {(error as Error).message}</p>;
  if (isLoading) return <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={`s${i}`} className="h-10 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      {modo === "estoque" && <IndicadoresRepasse veiculos={filtrados} />}
      {modo === "estoque" && (
        <button type="button" className="inline-flex items-center gap-1.5 text-sm rounded-md border border-border px-3 py-1.5 hover:bg-muted"
          onClick={() => { setF({ ...f, comAlerta: !f.comAlerta }); setPagina(0); }} aria-pressed={f.comAlerta}>
          <TriangleAlert className="h-4 w-4 text-destructive" />
          <strong>{totalAlertas.toLocaleString("pt-BR")}</strong> alerta(s) sem ciente
        </button>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <FiltrosBarra veiculos={base} f={f} onChange={(n) => { setF(n); setPagina(0); }} ocultarAnuncio={modo === "anunciar"} />
        <ConfigColunas tela={tela} visiveis={cols.visiveis} ordem={cols.ordem} onAplicar={(v, o) => { cols.setVisiveis(v); cols.setOrdem(o); }} />
      </div>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-3">
          <span><strong>{filtrados.length.toLocaleString("pt-BR")}</strong> veículo(s) após filtros</span>
          {podeAprovar && (
            <Button size="sm" disabled={selecionados.length === 0 || lote.isPending} onClick={() => setConfirmar(true)}>
              {lote.isPending ? "Aprovando…" : `Aprovar selecionados (${selecionados.length})`}
            </Button>
          )}
        </div>
        <ResumoOrdenacao criterios={ord.criterios} rotulo={(k) => colunaPorKey(k)?.label ?? k} onInverter={ord.inverter} onRemover={ord.remover} onLimpar={ord.limpar} />
      </div>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {podeAprovar && (
                <TableHead className="w-8">
                  <Checkbox aria-label="Selecionar todos os visíveis" checked={todosSel}
                    onCheckedChange={(c) => setSelecao(c === true ? new Set(aprovaveis.map((v) => v.id)) : new Set())} />
                </TableHead>
              )}
              {modo === "anunciar" && <TableHead>Ação</TableHead>}
              {cols.ativas.map((k) => {
                const c = colunaPorKey(k);
                return c ? (
                  <TableHead key={k} className={cn("whitespace-normal align-bottom", c.direita && "text-right")}>
                    <CabecalhoOrdenavel colKey={k} criterios={ord.criterios} onAlternar={ord.alternar} alinhar={c.direita ? "right" : "left"}>{c.label}</CabecalhoOrdenavel>
                  </TableHead>
                ) : null;
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {linhas.length === 0 && (
              <TableRow><TableCell colSpan={cols.ativas.length + 2} className="text-center text-muted-foreground py-8">
                {base.length === 0 ? (modo === "estoque" ? "Nenhum veículo. Importe a base de estoque REPASSE." : "Nenhum veículo aguardando anúncio.") : "Nenhum veículo com esses filtros."}
              </TableCell></TableRow>
            )}
            {linhas.map((v) => (
              <TableRow key={v.id} className="cursor-pointer" onClick={() => setSelId(v.id)}>
                {podeAprovar && (
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={`Selecionar ${v.placa}`} checked={selecao.has(v.id)} disabled={v.situacao_anuncio === "ANUNCIADO"}
                      onCheckedChange={(c) => alternarSel(v.id, c === true)} />
                  </TableCell>
                )}
                {modo === "anunciar" && (
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    {statusAnuncioExibido(v) === "ANUNCIADO" ? (
                      <span className="inline-flex items-center gap-1 text-sm text-muted-foreground" title={v.anunciado_em ? `Marcado em ${new Date(v.anunciado_em).toLocaleString("pt-BR")}` : undefined}>
                        <CheckCircle2 className="h-4 w-4 text-primary" />Anunciado{v.anunciado_por_nome ? ` por ${v.anunciado_por_nome}` : ""}
                      </span>
                    ) : (
                      <Button size="sm" disabled={nivel < 2 || marcar.isPending} onClick={() => marcar.mutate(v.id)}>
                        <CheckCircle2 className="h-4 w-4 mr-1" />Marcar como anunciado
                      </Button>
                    )}
                  </TableCell>
                )}
                {cols.ativas.map((k) => {
                  const c = colunaPorKey(k);
                  if (!c) return null;
                  const bruto = c.valor(v);
                  if (k === "preco_sugerido_atual" && podeAprovar && v.preco_sugerido_atual != null) {
                    return <TableCell key={k}><PrecoInline v={v} texto={edicoes[v.id]}
                      onTexto={(t) => setEdicoes((e0) => { const n = { ...e0 }; if (t === undefined) delete n[v.id]; else n[v.id] = t; return n; })} /></TableCell>;
                  }
                  return <TableCell key={k} className={cn("whitespace-normal break-words align-top", c.direita && "text-right")}>{c.render ? c.render(v) : bruto == null || bruto === "" ? "—" : String(bruto)}</TableCell>;
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end gap-2 text-sm">
        <Button variant="outline" size="sm" disabled={pag === 0} onClick={() => setPagina(pag - 1)}>Anterior</Button>
        <span>Página {pag + 1} de {totalPag}</span>
        <Button variant="outline" size="sm" disabled={pag >= totalPag - 1} onClick={() => setPagina(pag + 1)}>Próxima</Button>
      </div>
      <DetalheVeiculo veiculo={sel} onClose={() => setSelId(null)} />
      <AlertDialog open={confirmar} onOpenChange={setConfirmar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aprovar {selecionados.length} veículo(s)?</AlertDialogTitle>
            <AlertDialogDescription>Cada linha usa o valor exibido no campo (editado ou sugerido). Linhas que não passarem na validação serão listadas com o motivo.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => lote.mutate()}>Aprovar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={!!recusas} onOpenChange={(o) => !o && setRecusas(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{recusas?.length ?? 0} linha(s) não aprovada(s)</AlertDialogTitle>
          </AlertDialogHeader>
          <ul className="max-h-72 overflow-y-auto text-sm space-y-1">
            {(recusas ?? []).map((x) => <li key={x.placa}><span className="font-mono font-semibold">{x.placa}</span> — {x.motivo}</li>)}
          </ul>
          <AlertDialogFooter><AlertDialogAction>Fechar</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
