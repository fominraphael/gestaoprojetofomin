import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { ImportarBases } from "@/components/repasse/ImportarBases";

export const Route = createFileRoute("/_authenticated/_repasse/repasse/importar")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Importar bases — Gestão de Estoque REPASSE" },
      { name: "description", content: "Importação das bases de estoque, vendidos, em oferta e ativos." },
      { property: "og:title", content: "Importar bases — REPASSE" },
      { property: "og:description", content: "Importação das bases de estoque, vendidos, em oferta e ativos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="p-4 md:p-6 space-y-4">
      <div><h1 className="text-2xl font-semibold">Importar bases</h1><p className="text-sm text-muted-foreground">Importação das bases de estoque, vendidos, em oferta e ativos.</p></div>
      <ImportarBases />
    </div>
  ),
});
