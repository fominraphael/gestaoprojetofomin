import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { nivelQuery } from "@/components/repasse/RepasseTabela";
import { MatrizConfig } from "@/components/repasse/matriz/MatrizConfig";
import { MatrizImportar } from "@/components/repasse/matriz/MatrizImportar";
import { MatrizRegua } from "@/components/repasse/matriz/MatrizRegua";
import { MatrizVisao } from "@/components/repasse/matriz/MatrizVisao";

function MatrizPage() {
  const pode = (useQuery(nivelQuery).data ?? 0) >= 3;
  return (
    <div className="p-4 md:p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Matriz de Repasse e Régua de Leilões</h1>
        <p className="text-sm text-muted-foreground">Classificação A–D por 4 indicadores e preço inicial de leilão por classe e participações.</p>
      </div>
      <Tabs defaultValue="visao">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="visao">Estoque classificado</TabsTrigger>
          <TabsTrigger value="importar">Importar bases</TabsTrigger>
          <TabsTrigger value="matriz">Configuração da matriz</TabsTrigger>
          <TabsTrigger value="regua">Régua de leilões</TabsTrigger>
        </TabsList>
        <TabsContent value="visao"><MatrizVisao /></TabsContent>
        <TabsContent value="importar"><MatrizImportar pode={pode} /></TabsContent>
        <TabsContent value="matriz"><MatrizConfig pode={pode} /></TabsContent>
        <TabsContent value="regua"><MatrizRegua pode={pode} /></TabsContent>
      </Tabs>
    </div>
  );
}

export const Route = createFileRoute("/_authenticated/_repasse/repasse/matriz")({
  errorComponent: ModuleErrorBoundary,
  head: () => ({
    meta: [
      { title: "Matriz de Repasse e Régua de Leilões — REPASSE" },
      { name: "description", content: "Classificação dos veículos de repasse e preço inicial de leilão por faixa de participações." },
      { property: "og:title", content: "Matriz de Repasse — REPASSE" },
      { property: "og:description", content: "Classificação dos veículos de repasse e preço inicial de leilão por faixa de participações." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MatrizPage,
});
