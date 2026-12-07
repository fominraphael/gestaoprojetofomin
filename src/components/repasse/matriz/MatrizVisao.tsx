import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ACOES, LABEL_FAIXA } from "@/lib/repasse-matriz";
import { moeda, numero } from "../formatos";
import { MatrizDetalhe } from "./MatrizDetalhe";
import { useMatriz, type VeiculoComMatriz } from "./useMatriz";

const POR_PAGINA = 50;
const pts = (p: number | null) => (p == null ? <span className="text-destructive">—</span> : p);

export function MatrizVisao() {
  const { lista, carregando, erro } = useMatriz();
  const [busca, setBusca] = useState("");
  const [classe, setClasse] = useState("todas");
  const [pagina, setPagina] = useState(0);
  const [sel, setSel] = useState<VeiculoComMatriz | null>(null);
  const filtrados = useMemo(() => {
    const q = busca.trim().toUpperCase();
    return lista.filter((v) =>
      (!q || v.placa.includes(q) || (v.modelo ?? "").toUpperCase().includes(q)) &&
      (classe === "todas" || (classe === "pendente" ? v.matriz.classe == null : v.matriz.classe === classe)));
  }, [lista, busca, classe]);
  const contagem = useMemo(() => {
    const c: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, pendente: 0 };
    for (const v of lista) c[v.matriz.classe ?? "pendente"] = (c[v.matriz.classe ?? "pendente"] ?? 0) + 1;
    return c;
  }, [lista]);

  if (erro) return <p className="text-destructive text-sm">Erro ao carregar: {erro.message}</p>;
  if (carregando) return <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={`s${i}`} className="h-10 w-full" />)}</div>;
  const totalPag = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const pag = Math.min(pagina, totalPag - 1);
  const linhas = filtrados.slice(pag * POR_PAGINA, (pag + 1) * POR_PAGINA);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-sm">
        {(["A", "B", "C", "D"] as const).map((k) => <Badge key={k} variant="outline">Classe {k}: {contagem[k]}</Badge>)}
        <Badge variant="destructive">Pendente de dados: {contagem["pendente"]}</Badge>
      </div>
      <div className="flex flex-wrap gap-2">
        <Input className="max-w-xs" placeholder="Buscar placa ou modelo" value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(0); }} aria-label="Buscar" />
        <Select value={classe} onValueChange={(x) => { setClasse(x); setPagina(0); }}>
          <SelectTrigger className="w-48" aria-label="Classe"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as classes</SelectItem>
            {["A", "B", "C", "D"].map((k) => <SelectItem key={k} value={k}>Classe {k}</SelectItem>)}
            <SelectItem value="pendente">Pendente de dados</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-md border border-border overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            <TableHead>Placa</TableHead><TableHead>Modelo</TableHead><TableHead>Cód. FIPE</TableHead><TableHead>Ano</TableHead><TableHead className="text-right">Km</TableHead>
            <TableHead>Classe</TableHead><TableHead className="text-right">Nota</TableHead><TableHead className="text-right">Lances</TableHead><TableHead className="text-right">Partic.</TableHead>
            <TableHead className="text-right">Vendas</TableHead><TableHead className="text-right">FIPE</TableHead><TableHead className="text-right">Partic. atuais</TableHead><TableHead>Faixa</TableHead>
            <TableHead className="text-right">Custo</TableHead><TableHead className="text-right">FIPE R$</TableHead><TableHead className="text-right">Calculado</TableHead>
            <TableHead className="text-right">Teto</TableHead><TableHead className="text-right">Preço inicial</TableHead><TableHead>Ações</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {linhas.map((v) => {
              const m = v.matriz;
              return (
                <TableRow key={v.id} className="cursor-pointer" onClick={() => setSel(v)}>
                  <TableCell className="font-mono font-semibold">{v.placa}</TableCell>
                  <TableCell className="max-w-48 truncate">{v.modelo ?? "—"}</TableCell>
                  <TableCell>{v.codigo_fipe ?? "—"}</TableCell><TableCell>{v.ano_modelo ?? "—"}</TableCell>
                  <TableCell className="text-right">{numero(v.km)}</TableCell>
                  <TableCell>{m.classe ? <Badge variant="outline">{m.classe}</Badge> : <Badge variant="destructive" title={m.pendencias.join("\n")}>Pendente de dados</Badge>}</TableCell>
                  <TableCell className="text-right">{m.nota == null ? "—" : m.nota.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}{m.situacao === "REDISTRIBUIDA" ? "*" : ""}</TableCell>
                  <TableCell className="text-right">{pts(m.lances.pontos)}</TableCell><TableCell className="text-right">{pts(m.participacoes.pontos)}</TableCell>
                  <TableCell className="text-right">{pts(m.vendas.pontos)}</TableCell><TableCell className="text-right">{pts(m.fipe.pontos)}</TableCell>
                  <TableCell className="text-right">{m.participacoes_atuais ?? "—"}</TableCell>
                  <TableCell className="whitespace-nowrap">{m.faixa ? LABEL_FAIXA[m.faixa] : "—"}</TableCell>
                  <TableCell className="text-right">{moeda(v.custo_total)}</TableCell><TableCell className="text-right">{moeda(v.fipe)}</TableCell>
                  <TableCell className="text-right">{moeda(m.preco_calculado)}</TableCell><TableCell className="text-right">{moeda(m.teto)}</TableCell>
                  <TableCell className="text-right font-semibold" title={[...m.pendencias_preco, ...m.alertas].join("\n")}>
                    {m.preco_sugerido == null ? <span className="text-destructive text-xs">Indisponível</span> : moeda(m.preco_sugerido)}
                    {m.alertas.length > 0 && <span className="text-destructive"> !</span>}
                  </TableCell>
                  <TableCell className="text-xs">{m.regra?.acoes.map((a) => ACOES.find((x) => x.id === a)?.label).join(", ") || "—"}</TableCell>
                </TableRow>
              );
            })}
            {linhas.length === 0 && <TableRow><TableCell colSpan={19} className="text-center text-muted-foreground py-6">Nenhum veículo.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{filtrados.length} veículos · clique na linha para ver a memória do cálculo</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={pag === 0} onClick={() => setPagina(pag - 1)}>Anterior</Button>
          <span className="self-center">{pag + 1}/{totalPag}</span>
          <Button variant="outline" size="sm" disabled={pag >= totalPag - 1} onClick={() => setPagina(pag + 1)}>Próxima</Button>
        </div>
      </div>
      <MatrizDetalhe v={sel} onClose={() => setSel(null)} />
    </div>
  );
}
