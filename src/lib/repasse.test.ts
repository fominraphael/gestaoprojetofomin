import { describe, it, expect } from "vitest";
import { arredondar500, terminaEm500, normalizarPlaca, placaValida, derivarStatus, classificar, calcularPreco, parseNumero, type DadosVeiculo } from "./repasse";

const base: DadosVeiculo = { dias_estoque: 40, km: 50000, custo_total: 30000, fipe: 40000, perc_fipe: 75, fotos_qtd: 10, leads_60: 3, valor_anunciado: null, ano_modelo: "2019/2020" };

describe("arredondamento em 500", () => {
  it("18.200 vira 18.500", () => expect(arredondar500(18200)).toBe(18500));
  it("18.700 vira 18.500", () => expect(arredondar500(18700)).toBe(18500));
  it("19.000 (empate) vira 19.500", () => expect(arredondar500(19000)).toBe(19500));
  it("aceita apenas finais 500", () => {
    expect(terminaEm500(28500)).toBe(true);
    expect(terminaEm500(28990)).toBe(false);
  });
});

describe("placa", () => {
  it("normaliza ABC-1D23 e abc1d23", () => {
    expect(normalizarPlaca("ABC-1D23")).toBe("ABC1D23");
    expect(normalizarPlaca(" abc1d23 ")).toBe("ABC1D23");
  });
  it("rejeita placa fora do padrão de 7 caracteres", () => expect(placaValida("AB12345")).toBe(false));
});

describe("status", () => {
  it("vendido quando está na base de vendidos", () => expect(derivarStatus(["vendidos", "oferta"])).toBe("VENDIDO"));
  it("em oferta", () => expect(derivarStatus(["oferta"])).toBe("EM OFERTA"));
  it("ativo", () => expect(derivarStatus(["ativos"])).toBe("ATIVO"));
  it("pendente anúncio quando ausente das três bases", () => expect(derivarStatus([])).toBe("PENDENTE ANÚNCIO"));
});

describe("classificação e preço", () => {
  it("sem regra ativa não classifica", () => expect(classificar(base, null).classe).toBeNull());
  it("aplica pesos e limites configurados", () => {
    const r = classificar(base, { indicadores: [{ campo: "dias_estoque", peso: 2, faixas: [{ min: 0, max: 60, pontos: 10 }] }], limites: { A: 20, B: 10, C: 5, D: 0 } });
    expect(r.pontuacao).toBe(20);
    expect(r.classe).toBe("A");
  });
  it("preço sugerido termina em 500", () => {
    const r = calcularPreco(base, "A", { base: "fipe", percentuais: { A: 90 } });
    expect(r.preco_calculado).toBe(36000);
    expect(r.preco_sugerido).toBe(36500);
  });
  it("lê valores em formato brasileiro", () => expect(parseNumero("R$ 1.234,50")).toBe(1234.5));
});
