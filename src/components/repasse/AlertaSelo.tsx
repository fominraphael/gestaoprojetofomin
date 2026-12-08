import { TriangleAlert } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { labelAlerta } from "@/lib/repasse";
import type { VeiculoCompleto } from "@/lib/repasse-dados";
import { cn } from "@/lib/utils";

/** Selo da linha: destaque some quando todos os alertas foram marcados como ciente. */
export function AlertaSelo({ v }: { v: VeiculoCompleto }) {
  const as = v.alertas_ativos ?? [];
  if (as.length === 0) return null;
  const pendente = as.some((a) => !a.ciente_em);
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className={cn("inline-flex items-center gap-0.5 text-xs", pendente ? "text-destructive" : "text-muted-foreground")} aria-label={`${as.length} alerta(s)`}>
            <TriangleAlert className="h-4 w-4" />{as.length > 1 ? as.length : null}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <ul className="space-y-1 text-xs">
            {as.map((a) => <li key={a.id}>{labelAlerta(a.tipo)}{a.detalhe ? ` — ${a.detalhe}` : ""}{a.ciente_em ? " (ciente)" : ""}</li>)}
          </ul>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
