import { Outlet, createFileRoute } from "@tanstack/react-router";
import { ModuleErrorBoundary } from "@/components/ModuleErrorBoundary";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/hooks/use-auth";
import { ModuleAccessDenied } from "@/components/ModuleAccessDenied";
import { MODULES, userCanAccess } from "@/lib/modules";

const mod = MODULES.find((m) => m.id === "certificados-digitais")!;

export const Route = createFileRoute("/_authenticated/_certificados")({
  errorComponent: ModuleErrorBoundary,
  component: Layout,
});

function Layout() {
  const { user, isAdmin } = useAuth();
  // Módulo exclusivo de administradores (regra também aplicada no banco).
  if (!userCanAccess(mod, isAdmin, user?.modulos ?? [])) return <ModuleAccessDenied label={mod.label} />;
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <main className="flex-1 min-w-0 overflow-x-hidden"><Outlet /></main>
    </div>
  );
}
