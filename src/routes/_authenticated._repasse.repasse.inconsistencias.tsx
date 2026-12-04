import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { Inconsistencias } from "@/components/repasse/Inconsistencias";

export const Route = createFileRoute("/_authenticated/_repasse/repasse/inconsistencias")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Inconsistências — Gestão de Estoque REPASSE" },
      { name: "description", content: "Placas inválidas, duplicadas, conflitos entre bases e falhas de cálculo." },
      { property: "og:title", content: "Inconsistências — REPASSE" },
      { property: "og:description", content: "Placas inválidas, duplicadas, conflitos entre bases e falhas de cálculo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="p-4 md:p-6 space-y-4">
      <div><h1 className="text-2xl font-semibold">Inconsistências</h1><p className="text-sm text-muted-foreground">Placas inválidas, duplicadas, conflitos entre bases e falhas de cálculo.</p></div>
      <Inconsistencias />
    </div>
  ),
});
