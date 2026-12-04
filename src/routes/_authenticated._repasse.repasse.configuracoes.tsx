import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { ConfiguracoesRepasse } from "@/components/repasse/ConfiguracoesRepasse";

export const Route = createFileRoute("/_authenticated/_repasse/repasse/configuracoes")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Configurações — Gestão de Estoque REPASSE" },
      { name: "description", content: "Regras versionadas de classificação e preço e perfis do módulo." },
      { property: "og:title", content: "Configurações — REPASSE" },
      { property: "og:description", content: "Regras versionadas de classificação e preço e perfis do módulo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="p-4 md:p-6 space-y-4">
      <div><h1 className="text-2xl font-semibold">Configurações</h1><p className="text-sm text-muted-foreground">Regras versionadas de classificação e preço e perfis do módulo.</p></div>
      <ConfiguracoesRepasse />
    </div>
  ),
});
