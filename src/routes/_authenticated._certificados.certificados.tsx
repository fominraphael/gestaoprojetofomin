import { createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { CertificadosPage } from "@/components/certificados/CertificadosPage";

const descricao = "Vencimento dos certificados digitais por loja, com aviso diário por e-mail.";

export const Route = createFileRoute("/_authenticated/_certificados/certificados")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Certificados digitais — MODULOS AB SEMINOVOS" },
      { name: "description", content: descricao },
      { property: "og:title", content: "Certificados digitais" },
      { property: "og:description", content: descricao },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CertificadosPage,
});
