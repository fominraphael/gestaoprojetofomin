import { describe, expect, it } from "vitest";
import {
  CONFIG_PADRAO, calcularMatriz, classeDaNota, faixaKm, faixaParticipacao, montarIndices, pontuar, type RegraRegua,
} from "./repasse-matriz";

const todas = { vendas_lances: true, historico_aa: true, historico_fipe: true };
const cfg = { ...CONFIG_PADRAO, estatistica_fipe: "media" as const, campo_participacoes: "Participações" };
const idx = montarIndices({
  vendas_lances: [{ modelo: "ONIX LT", vendas: 22, lances: 3.3 }],
  historico_aa: [{ modelo: "ONIX LT", qtd: 1 }],
  historico_fipe: [{ codigo: "0040011", ano: 2022, km: 20000, perc: 82 }],
});
const regua: RegraRegua[] = [{ classe: "A", faixa: "0-5", perc_custo: 5, teto_fipe: 85, reducao: null, acoes: [] }];
const veic = { modelo: "Onix  LT", codigo_fipe: "004001-1", ano_modelo: "2021/2022", km: 25000, custo_total: 50000, fipe: 60000, dados_estoque: { "Participações": 3 } };

describe("matriz de repasse", () => {
  it("arredonda média de lances para cima (3,3 → acima de 3 = 30)", () => {
    expect(pontuar(Math.ceil(3.3), CONFIG_PADRAO.lances)).toBe(30);
    expect(pontuar(Math.ceil(2.3), CONFIG_PADRAO.lances)).toBe(22.5);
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
