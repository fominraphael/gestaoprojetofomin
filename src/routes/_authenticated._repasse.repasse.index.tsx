import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { RepasseTabela } from "@/components/repasse/RepasseTabela";
import { ReprocessarEstoque } from "@/components/repasse/ReprocessarEstoque";

export const Route = createFileRoute("/_authenticated/_repasse/repasse/")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Estoque REPASSE — Gestão de Estoque REPASSE" },
      { name: "description", content: "Veículos da base mãe com status, classificação, preço e anúncio." },
      { property: "og:title", content: "Estoque REPASSE — REPASSE" },
      { property: "og:description", content: "Veículos da base mãe com status, classificação, preço e anúncio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-semibold">Estoque REPASSE</h1><p className="text-sm text-muted-foreground">Veículos da base mãe com status, classificação, preço e anúncio.</p></div><ReprocessarEstoque /></div>
      <RepasseTabela modo="estoque" />
    </div>
  ),
});
