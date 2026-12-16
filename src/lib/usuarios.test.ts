import { describe, it, expect, vi, beforeEach } from "vitest";

const profilesData = Array.from({ length: 1114 }, (_, i) => ({
  id: i === 1110 ? "brenda-id" : `user-${i}`,
  username: i === 1110 ? "Brenda" : `usuario_${i}`,
  nome_fantasia: i === 1110 ? "Brenda" : `Loja ${i}`,
  status: "approved",
  ativo: true,
  tipo_usuario: i === 1110 ? "Administrador" : "Lojista",
  modulos: ["documentos"],
  created_at: new Date(Date.UTC(2026, 11, 16) - i * 60_000).toISOString(),
}));

const adminRolesData = [{ user_id: "brenda-id", role: "admin" }];

vi.mock("@/integrations/supabase/client", () => {
  const makeBuilder = (table: string) => {
    let onlyAdmin = false;
    const builder = {
      select: vi.fn(() => builder),
      eq: vi.fn((col: string, val: string) => {
        if (col === "role" && val === "admin") onlyAdmin = true;
        return builder;
      }),
      order: vi.fn(() => builder),
      range: vi.fn(async (from: number, to: number) => {
        const source =
          table === "profiles"
            ? profilesData
            : onlyAdmin
              ? adminRolesData
              : adminRolesData;
        return { data: source.slice(from, to + 1), error: null };
      }),
    };
    return builder;
  };

  return {
    supabase: {
      from: vi.fn((table: string) => makeBuilder(table)),
    },
  };
});

import { obterUsuarios } from "./usuarios";

describe("obterUsuarios", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("carrega todos os usuários além do limite de 1000 linhas e inclui Brenda como admin", async () => {
    const lista = await obterUsuarios();
    expect(lista).toHaveLength(1114);
    const brenda = lista.find((u) => u.username === "Brenda");
    expect(brenda).toBeDefined();
    expect(brenda?.id).toBe("brenda-id");
    expect(brenda?.role).toBe("admin");
  });
});