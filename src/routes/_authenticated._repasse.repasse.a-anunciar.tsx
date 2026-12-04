import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { RepasseTabela } from "@/components/repasse/RepasseTabela";

export const Route = createFileRoute("/_authenticated/_repasse/repasse/a-anunciar")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "À anunciar — Gestão de Estoque REPASSE" },
      { name: "description", content: "Veículos com preço aprovado aguardando a marcação de anúncio." },
      { property: "og:title", content: "À anunciar — REPASSE" },
      { property: "og:description", content: "Veículos com preço aprovado aguardando a marcação de anúncio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="p-4 md:p-6 space-y-4">
      <div><h1 className="text-2xl font-semibold">À anunciar</h1><p className="text-sm text-muted-foreground">Veículos com preço aprovado aguardando a marcação de anúncio.</p></div>
      <RepasseTabela modo="anunciar" />
    </div>
  ),
});
