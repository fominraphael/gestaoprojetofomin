import { describe, expect, it } from "vitest";
import { certificadosParaAvisar, diasVencido, hojeSaoPaulo, mascararCnpj, situacaoCertificado } from "./certificados";

const c = (data_vencimento: string, ativo = true) => ({ data_vencimento, ativo });

describe("avisos de certificados digitais", () => {
  it("avisa no dia do vencimento", () => {
    expect(certificadosParaAvisar([c("2026-12-16")], "2026-12-16")).toHaveLength(1);
  });

  it("continua avisando todos os dias enquanto a data não for atualizada", () => {
    expect(certificadosParaAvisar([c("2026-12-09")], "2026-12-16")).toHaveLength(1);
    expect(certificadosParaAvisar([c("2026-12-09")], "2027-03-01")).toHaveLength(1);
  });

  it("para de avisar quando a data passa a ser posterior ao dia atual", () => {
    expect(certificadosParaAvisar([c("2026-12-17")], "2026-12-16")).toHaveLength(0);
  });

  it("não avisa certificado desativado", () => {
    expect(certificadosParaAvisar([c("2026-12-09", false)], "2026-12-16")).toHaveLength(0);
  });

  it("usa o dia de São Paulo, não o UTC", () => {
    expect(hojeSaoPaulo(new Date("2026-12-17T01:30:00Z"))).toBe("2026-12-16");
  });

  it("classifica a situação e conta os dias", () => {
    expect(situacaoCertificado("2026-12-15", "2026-12-16")).toBe("vencido");
    expect(situacaoCertificado("2026-12-16", "2026-12-16")).toBe("vence_hoje");
    expect(situacaoCertificado("2026-12-17", "2026-12-16")).toBe("em_dia");
    expect(diasVencido("2026-12-09", "2026-12-16")).toBe(7);
  });

  it("formata o CNPJ", () => {
    expect(mascararCnpj("00827783004179")).toBe("00.827.783/0041-79");
  });
});
