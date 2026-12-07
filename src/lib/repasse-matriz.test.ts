import { describe, expect, it } from "vitest";
import {
  CONFIG_PADRAO, calcularMatriz, diferencasSugeridas, classeDaNota, validarLimites, faixaKm, faixaParticipacao, montarIndices, pontuar, type RegraRegua,
} from "./repasse-matriz";

const todas = { vendas_lances: true, historico_aa: true, historico_fipe: true };
const cfg = { ...CONFIG_PADRAO, estatistica_fipe: "media" as const, campo_participacoes: "Participações" };
const idx = montarIndices({
  vendas_lances: [{ modelo: "ONIX LT", vendas: 22, lances: 3.3 }],
  historico_aa: [{ modelo: "ONIX LT", qtd: 1, data: "2026-12-01T10:00:00" }],
  historico_fipe: [{ codigo: "0040011", ano: 2022, km: 20000, perc: 82, data: "2026-12-01T10:00:00" }],
}, "2026-12-07T08:00:00");
const regua: RegraRegua[] = [{ classe: "A", faixa: "0-5", perc_custo: 5, teto_fipe: 85, reducao: null, acoes: [] }];
const veic = { modelo: "Onix  LT", codigo_fipe: "004001-1", ano_modelo: "2021/2022", km: 25000, custo_total: 50000, fipe: 60000, dados_estoque: { "Participações": 3 } };

describe("matriz de repasse", () => {
  it("Vendidos Base e % FIPE consideram só vendas dos últimos 45 dias", () => {
    const i = montarIndices({ vendas_lances: [], historico_fipe: [], historico_aa: [
      { modelo: "X", qtd: 2, data: "2026-11-01T00:00:00" }, { modelo: "X", qtd: 9, data: "2026-10-01T00:00:00" },
    ] }, "2026-12-07T08:00:00");
    expect(i.participacoesModelo.get("X")).toEqual({ media: 2, n: 1 });
  });
  it("arredonda média de lances para cima (3,3 → acima de 3 = 30)", () => {
    expect(pontuar(Math.ceil(3.3), CONFIG_PADRAO.lances)).toBe(30);
    expect(pontuar(Math.ceil(2.3), CONFIG_PADRAO.lances)).toBe(22.5);
    expect(pontuar(1, CONFIG_PADRAO.lances)).toBe(7.5);
    expect(pontuar(0, CONFIG_PADRAO.lances)).toBeNull();
  });
  it("participações: 1 = 30, até 3 = 22,5, até 5 = 15, acima de 5 = 7,5", () => {
    expect(pontuar(1, CONFIG_PADRAO.participacoes)).toBe(30);
    expect(pontuar(1.2, CONFIG_PADRAO.participacoes)).toBe(22.5);
    expect(pontuar(3, CONFIG_PADRAO.participacoes)).toBe(22.5);
    expect(pontuar(5, CONFIG_PADRAO.participacoes)).toBe(15);
    expect(pontuar(5.1, CONFIG_PADRAO.participacoes)).toBe(7.5);
  });
  it("vendas e %FIPE: acima de 20 / acima de 80 são estritos", () => {
    expect(pontuar(20, CONFIG_PADRAO.vendas)).toBe(12.5);
    expect(pontuar(21, CONFIG_PADRAO.vendas)).toBe(15);
    expect(pontuar(5, CONFIG_PADRAO.vendas)).toBe(5);
    expect(pontuar(80, CONFIG_PADRAO.fipe)).toBe(20);
    expect(pontuar(80.1, CONFIG_PADRAO.fipe)).toBe(25);
    expect(pontuar(64, CONFIG_PADRAO.fipe)).toBe(5);
  });
  it("aplicar sugeridas sobre configuração vazia cria os 4 indicadores", () => {
    const vazia = { ...CONFIG_PADRAO, lances: [], participacoes: [], vendas: [], fipe: [] };
    expect(diferencasSugeridas(vazia).every((d) => d.status === "criar")).toBe(true);
    expect(diferencasSugeridas(CONFIG_PADRAO).every((d) => d.status === "igual")).toBe(true);
  });
  it("faixas de 15 mil km sem lacuna", () => {
    expect(faixaKm(15000)).toBe(0);
    expect(faixaKm(15001)).toBe(1);
    expect(faixaKm(30000)).toBe(1);
    expect(faixaKm(30001)).toBe(2);
  });
  it("classes A ≥80, B ≥70, C ≥55, D <55", () => {
    expect(classeDaNota(80)).toBe("A");
    expect(classeDaNota(79.9)).toBe("B");
    expect(classeDaNota(70)).toBe("B");
    expect(classeDaNota(54.9)).toBe("D");
  });
  it("usa a pontuação mínima configurada por classe", () => {
    const l = { A: 90, B: 75, C: 60 };
    expect(classeDaNota(89.9, l)).toBe("B");
    expect(classeDaNota(90, l)).toBe("A");
    expect(classeDaNota(60, l)).toBe("C");
    expect(classeDaNota(59.9, l)).toBe("D");
    expect(validarLimites({ A: 70, B: 70, C: 55 })).not.toBeNull();
    expect(validarLimites(l)).toBeNull();
  });
  it("faixas de participações do veículo", () => {
    expect(faixaParticipacao(5)).toBe("0-5");
    expect(faixaParticipacao(6)).toBe("6-10");
    expect(faixaParticipacao(20)).toBe("16-20");
    expect(faixaParticipacao(21)).toBe("21+");
  });
  it("nota máxima 100 e preço = menor entre custo+% e teto FIPE (exemplo do documento)", () => {
    const r = calcularMatriz(veic, idx, cfg, regua, todas);
    expect(r.nota).toBe(100);
    expect(r.classe).toBe("A");
    expect(r.preco_calculado).toBe(52500);
    expect(r.teto).toBe(51000);
    expect(r.preco_sugerido).toBe(51000);
  });
  it("sem estatística FIPE definida fica pendente, sem classe", () => {
    const r = calcularMatriz(veic, idx, { ...cfg, estatistica_fipe: null }, regua, todas);
    expect(r.classe).toBeNull();
    expect(r.preco_sugerido).toBeNull();
  });
  it("sem origem de participações não calcula preço", () => {
    const r = calcularMatriz(veic, idx, { ...cfg, campo_participacoes: null }, regua, todas);
    expect(r.classe).toBe("A");
    expect(r.preco_sugerido).toBeNull();
  });
});

describe("família de modelo (Vendas e Lances x estoque)", () => {
  it("casa a versão completa com a família mais longa", async () => {
    const { familiaModelo } = await import("./repasse-matriz");
    const fam = ["COROLLA CROSS", "COROLLA"];
    expect(familiaModelo("COROLLA XEI 2.0 FLEX 16V AUT.", fam)).toBe("COROLLA");
    expect(familiaModelo("Corolla Cross XRE 2.0", fam)).toBe("COROLLA CROSS");
    expect(familiaModelo("COROLLAX 1.0", fam)).toBe("COROLLAX 1.0");
  });
});

describe("% FIPE sem vendas na faixa de km", () => {
  it("usa código FIPE + ano quando a faixa de km não tem vendas", () => {
    const i = montarIndices({ vendas_lances: [], historico_aa: [],
      historico_fipe: [{ codigo: "0011", ano: 2020, km: 100000, perc: 80, data: "2026-12-01T00:00:00" } as never] }, "2026-12-07T00:00:00");
    expect(i.fipe.get("0011|2020|0")).toBeUndefined();
    expect(i.fipeAno.get("0011|2020")).toEqual([80]);
  });
});

describe("redistribuição sem % FIPE", () => {
  const semFipe = { ...veic, codigo_fipe: "9999999" };
  it("quatro indicadores: soma normal, situação completa", () => {
    const r = calcularMatriz(veic, idx, cfg, regua, todas);
    expect(r.situacao).toBe("COMPLETA");
    expect(r.fator).toBe(1);
  });
  it("FIPE ausente: (lances+participações+vendidos)/75×100", () => {
    const r = calcularMatriz(semFipe, idx, cfg, regua, todas);
    expect(r.situacao).toBe("REDISTRIBUIDA");
    expect(r.nota_base).toBe(75);
    expect(r.nota).toBeCloseTo(100, 6);
  });
  it("exemplo do documento: 47,5 → 63,33", () => {
    const i = montarIndices({
      vendas_lances: [{ modelo: "ONIX LT", vendas: 12, lances: 2.5 }],
      historico_aa: [{ modelo: "ONIX LT", qtd: 4, data: "2026-12-01T10:00:00" }],
      historico_fipe: [],
    }, "2026-12-07T08:00:00");
    const r = calcularMatriz(semFipe, i, cfg, regua, todas);
    expect(r.nota_base).toBe(47.5);
    expect(r.nota).toBeCloseTo(63.3333, 3);
  });
  it("% FIPE válido abaixo de 65% vale 5 pontos, sem redistribuição", () => {
    const i = montarIndices({
      vendas_lances: [{ modelo: "ONIX LT", vendas: 22, lances: 3.3 }],
      historico_aa: [{ modelo: "ONIX LT", qtd: 1, data: "2026-12-01T10:00:00" }],
      historico_fipe: [{ codigo: "0040011", ano: 2022, km: 20000, perc: 60, data: "2026-12-01T10:00:00" }],
    }, "2026-12-07T08:00:00");
    const r = calcularMatriz(veic, i, cfg, regua, todas);
    expect(r.situacao).toBe("COMPLETA");
    expect(r.fipe.pontos).toBe(5);
  });
  it("faltando outro indicador não redistribui", () => {
    const r = calcularMatriz({ ...semFipe, modelo: "GOL" }, idx, cfg, regua, todas);
    expect(r.situacao).toBe("NAO_CALCULADA");
    expect(r.classe).toBeNull();
  });
});
