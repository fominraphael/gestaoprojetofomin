import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { diasVencido, formatarDataBR, situacaoCertificado, type Certificado } from "@/lib/certificados";

export interface CertificadosTabelaProps {
  certificados: Certificado[];
  hoje: string;
  onEditar: (c: Certificado) => void;
  onExcluir: (c: Certificado) => void;
  onAtivo: (c: Certificado, ativo: boolean) => void;
}

function Situacao({ c, hoje }: { c: Certificado; hoje: string }) {
  const s = situacaoCertificado(c.data_vencimento, hoje);
  if (s === "em_dia") return <Badge variant="secondary">Em dia</Badge>;
  return (
    <Badge variant="destructive">
      {s === "vence_hoje" ? "Vence hoje" : `Vencido há ${diasVencido(c.data_vencimento, hoje)} dia(s)`}
    </Badge>
  );
}

export function CertificadosTabela({ certificados, hoje, onEditar, onExcluir, onAtivo }: CertificadosTabelaProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Loja</TableHead>
            <TableHead>CNPJ</TableHead>
            <TableHead>Vencimento</TableHead>
            <TableHead>Situação</TableHead>
            <TableHead>Último aviso</TableHead>
            <TableHead>Ativo</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {certificados.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                Nenhum certificado encontrado.
              </TableCell>
            </TableRow>
          )}
          {certificados.map((c) => (
            <TableRow key={c.id} className={cn(!c.ativo && "opacity-60")}>
              <TableCell className="font-medium">{c.loja}</TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">{c.cnpj}</TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">{formatarDataBR(c.data_vencimento)}</TableCell>
              <TableCell><Situacao c={c} hoje={hoje} /></TableCell>
              <TableCell className="whitespace-nowrap text-muted-foreground">
                {c.ultima_notificacao_em ? formatarDataBR(c.ultima_notificacao_em) : "—"}
              </TableCell>
              <TableCell>
                <Switch checked={c.ativo} onCheckedChange={(v) => onAtivo(c, v)} aria-label={`Ativar ${c.loja}`} />
              </TableCell>
              <TableCell className="text-right whitespace-nowrap">
                <Button variant="ghost" size="icon" onClick={() => onEditar(c)} aria-label={`Editar ${c.loja}`}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => onExcluir(c)} aria-label={`Excluir ${c.loja}`}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
