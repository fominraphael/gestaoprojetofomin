import { describe, expect, it } from "vitest";
import { filtrarVeiculos, FILTROS_VAZIOS, finalidadeRepasse, lerParticipacoes, lerValorInicial, linhasDaMatriz, mapearLinhaEstoque, type VeiculoRepasse } from "./repasse";
import { validarItemLote, type VeiculoCompleto } from "./repasse-dados";
import { valorDaLinha } from "@/components/repasse/PrecoInline";

describe("Repasse v4 — leitura das planilhas", () => {
  it("ignora rodapés de total e apara cabeçalhos/valores", () => {
    const l = linhasDaMatriz([["Relatório"], ["Placa ", "Status ", "Qtde Part. Avaliações"], ["RTK5G23", "Ativo  ", 8], ["Total Veículos: 1", null, null], ["Total Valor de Compra: R$ 1,00", null, null]]);
    expect(l).toHaveLength(1);
    expect(l[0]).toEqual({ Placa: "RTK5G23", Status: "Ativo", "Qtde Part. Avaliações": 8 });
  });
  it("participações: número vira texto inteiro, vazio é inválido", () => {
    expect(lerParticipacoes({ "Qtde Part. Avaliações": 72 })).toBe("72");
    expect(lerParticipacoes({ "Qtde Part. Avaliações": null })).toBe("INVALIDA");
    expect(lerParticipacoes({ "Qtde Part. Avaliações": "abc" })).toBe("INVALIDA");
  });
  it("Valor Inicial Cadastro 0.00 fica vazio", () => {
    expect(lerValorInicial({ "Valor Inicial Cadastro": "0.00" })).toBeNull();
    expect(lerValorInicial({ "Valor Inicial Cadastro": "52500.00" })).toBe(52500);
  });
  it("só REPASSE entra no estoque", () => {
    expect(finalidadeRepasse({ Finalidade: "REPASSE " })).toBe(true);
    expect(finalidadeRepasse({ Finalidade: "VAREJO" })).toBe(false);
  });
  it("de-para da nova planilha de estoque", () => {
    const c = mapearLinhaEstoque({ Filial: "LOJA X", AnoModelo: 2020, "Fab/Mod": "2019/2020", "Custo Total Final": 50000, "C. TOTAL": 1, "FIPE ATUAL": 80000, "Valor Anunciado": 0, AcaoVarejo: "Manter", Status: "Em  Pedido", QuantidadeDeFotos: 12 });
    expect(c.loja).toBe("LOJA X"); expect(c.ano_modelo).toBe("2020"); expect(c.custo_total).toBe(50000);
    expect(c.fipe).toBe(80000); expect(c.perc_fipe).toBe(0); expect(c.acao).toBe("Manter");
    expect(c.status_estoque).toBe("Em Pedido"); expect(c.fotos_qtd).toBe(12);
  });
});

describe("Repasse v4 — aprovação e filtros", () => {
  it("lote recusa valor que não termina em 500", () => {
    expect(validarItemLote({ id: "1", placa: "A", preco: 30000 })).toMatch(/500/);
    expect(validarItemLote({ id: "1", placa: "A", preco: 30500 })).toBeNull();
  });
  it("aceita preço manual sem classificação e sem preço sugerido", () => {
    const v = { id: "1", placa: "ABC1D23", classificacao_atual: null, preco_sugerido_atual: null } as VeiculoCompleto;
    expect(valorDaLinha(v, "R$ 18.500,00")).toBe(18500);
    expect(validarItemLote({ id: v.id, placa: v.placa, preco: valorDaLinha(v, "R$ 18.500,00") })).toBeNull();
  });
  it("recusa preço manual zero ou negativo", () => {
    expect(validarItemLote({ id: "1", placa: "A", preco: 0 })).toMatch(/500/);
    expect(validarItemLote({ id: "1", placa: "A", preco: -500 })).toMatch(/500/);
  });
  it("Status Estoque e Com alerta combinam por E", () => {
    const v = (id: string, st: string, al: string[]) => ({ id, placa: id, status_estoque: st, tipos_alerta: al } as unknown as VeiculoRepasse);
    const l = [v("A", "Em Estoque", ["vendido_status_estoque"]), v("B", "Em Estoque", []), v("C", "Reservado", ["x"])];
    expect(filtrarVeiculos(l, { ...FILTROS_VAZIOS, statusEstoque: ["Em Estoque"], comAlerta: true }).map((x) => x.id)).toEqual(["A"]);
  });
});

describe("Status anúncio conforme Status AA", () => {
  it("vale apenas com Status AA PENDENTE ANÚNCIO", async () => {
    const { statusAnuncioExibido, noSubmenuAnunciar } = await import("./repasse");
    expect(statusAnuncioExibido({ status_atual: "PENDENTE ANÚNCIO", situacao_anuncio: "ANUNCIADO" })).toBe("ANUNCIADO");
    expect(statusAnuncioExibido({ status_atual: "ATIVO", situacao_anuncio: "ANUNCIADO" })).toBeNull();
    expect(statusAnuncioExibido({ status_atual: null, situacao_anuncio: "À ANUNCIAR" })).toBeNull();
    expect(noSubmenuAnunciar({ status_atual: "PENDENTE ANÚNCIO", situacao_anuncio: "ANUNCIADO" })).toBe(true);
    expect(noSubmenuAnunciar({ status_atual: "PENDENTE ANÚNCIO", situacao_anuncio: "NÃO ENVIADO" })).toBe(false);
    expect(noSubmenuAnunciar({ status_atual: "EM OFERTA", situacao_anuncio: "À ANUNCIAR" })).toBe(false);
  });
});
