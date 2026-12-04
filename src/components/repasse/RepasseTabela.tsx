import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CabecalhoOrdenavel, ResumoOrdenacao, useOrdenacao } from "@/components/OrdenacaoTabela";
import { ordenarLista } from "@/lib/ordenacao";
import { filtrarVeiculos, FILTROS_VAZIOS, type FiltrosRepasse } from "@/lib/repasse";
import { getNivelRepasse, getVeiculosRepasse, marcarAnunciado, type VeiculoCompleto } from "@/lib/repasse-dados";
import { cn } from "@/lib/utils";
import { colunaPorKey } from "./colunas";
import { ConfigColunas, useColunas } from "./ConfigColunas";
import { DetalheVeiculo } from "./DetalheVeiculo";
import { FiltrosBarra } from "./FiltrosBarra";
import { IndicadoresRepasse } from "./IndicadoresRepasse";
import { PrecoInline } from "./PrecoInline";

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

  const base = useMemo(
    () => (data ?? []).filter((v) => modo === "estoque" || v.situacao_anuncio === "À ANUNCIAR"),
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
  const sel: VeiculoCompleto | null = (data ?? []).find((v) => v.id === selId) ?? null;

  const marcar = useMutation({
    mutationFn: marcarAnunciado,
    onSuccess: () => { toast.success("Marcado como anunciado"); qc.invalidateQueries({ queryKey: ["repasse"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  if (error) return <p className="text-destructive text-sm">Erro ao carregar: {(error as Error).message}</p>;
  if (isLoading) return <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={`s${i}`} className="h-10 w-full" />)}</div>;

  return (
    <div className="space-y-4">
      {modo === "estoque" && <IndicadoresRepasse veiculos={filtrados} />}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <FiltrosBarra veiculos={base} f={f} onChange={(n) => { setF(n); setPagina(0); }} ocultarAnuncio={modo === "anunciar"} />
        <ConfigColunas tela={tela} visiveis={cols.visiveis} ordem={cols.ordem} onAplicar={(v, o) => { cols.setVisiveis(v); cols.setOrdem(o); }} />
      </div>
      <div className="flex items-center justify-between text-sm">
        <span><strong>{filtrados.length.toLocaleString("pt-BR")}</strong> veículo(s) após filtros</span>
        <ResumoOrdenacao criterios={ord.criterios} rotulo={(k) => colunaPorKey(k)?.label ?? k} onInverter={ord.inverter} onRemover={ord.remover} onLimpar={ord.limpar} />
      </div>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {modo === "anunciar" && <TableHead>Ação</TableHead>}
              {cols.ativas.map((k) => {
                const c = colunaPorKey(k);
                return c ? (
                  <TableHead key={k} className={cn("whitespace-nowrap", c.direita && "text-right")}>
                    <CabecalhoOrdenavel colKey={k} criterios={ord.criterios} onAlternar={ord.alternar} alinhar={c.direita ? "right" : "left"}>{c.label}</CabecalhoOrdenavel>
                  </TableHead>
                ) : null;
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {linhas.length === 0 && (
              <TableRow><TableCell colSpan={cols.ativas.length + 1} className="text-center text-muted-foreground py-8">
                {base.length === 0 ? (modo === "estoque" ? "Nenhum veículo. Importe a base de estoque REPASSE." : "Nenhum veículo aguardando anúncio.") : "Nenhum veículo com esses filtros."}
              </TableCell></TableRow>
            )}
            {linhas.map((v) => (
              <TableRow key={v.id} className="cursor-pointer" onClick={() => setSelId(v.id)}>
                {modo === "anunciar" && (
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" disabled={nivel < 2 || marcar.isPending} onClick={() => marcar.mutate(v.id)}>
                      <CheckCircle2 className="h-4 w-4 mr-1" />Marcar como anunciado
                    </Button>
                  </TableCell>
                )}
                {cols.ativas.map((k) => {
                  const c = colunaPorKey(k);
                  if (!c) return null;
                  const bruto = c.valor(v);
                  if (k === "preco_sugerido_atual" && modo === "estoque" && nivel >= 3 && v.preco_sugerido_atual != null) {
                    return <TableCell key={k}><PrecoInline v={v} /></TableCell>;
                  }
                  return <TableCell key={k} className={cn("whitespace-nowrap", c.direita && "text-right")}>{c.render ? c.render(v) : bruto == null || bruto === "" ? "—" : String(bruto)}</TableCell>;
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
      <DetalheVeiculo veiculo={sel} podeAprovar={modo === "estoque" && nivel >= 3} onClose={() => setSelId(null)} />
    </div>
  );
}
