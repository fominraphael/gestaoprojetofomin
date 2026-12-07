import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getVeiculosRepasse, type VeiculoCompleto } from "@/lib/repasse-dados";
import { getBasesMatriz, getConfigMatriz, getImportacoesMatriz, getRegua } from "@/lib/repasse-matriz-dados";
import { calcularMatriz, montarIndices, type ConfigMatriz, type ResultadoMatriz, type TipoBaseMatriz } from "@/lib/repasse-matriz";

export const configMatrizQuery = { queryKey: ["repasse", "matriz", "config"], queryFn: getConfigMatriz };
export const reguaQuery = { queryKey: ["repasse", "matriz", "regua"], queryFn: getRegua };
export const importacoesMatrizQuery = { queryKey: ["repasse", "matriz", "importacoes"], queryFn: getImportacoesMatriz };
export const basesQuery = { queryKey: ["repasse", "matriz", "bases"], queryFn: getBasesMatriz, staleTime: 60_000 };
const veiculosQuery = { queryKey: ["repasse", "veiculos"], queryFn: getVeiculosRepasse };

export type VeiculoComMatriz = VeiculoCompleto & { dados_estoque?: Record<string, unknown> | null; matriz: ResultadoMatriz };

/** Classificação e régua calculadas na leitura: mudanças nas bases ou na configuração aplicam-se na hora. */
export function useMatriz() {
  const v = useQuery(veiculosQuery);
  const b = useQuery(basesQuery);
  const c = useQuery(configMatrizQuery);
  const r = useQuery(reguaQuery);
  const prep = useMemo(() => {
    if (!b.data) return null;
    const carregadas: Record<TipoBaseMatriz, boolean> = {
      vendas_lances: b.data.vendas_lances.length > 0,
      historico_aa: b.data.historico_aa.length > 0,
      historico_fipe: b.data.historico_fipe.length > 0,
    };
    return { idx: montarIndices(b.data), carregadas };
  }, [b.data]);
  /** Calcula com qualquer configuração (usado também na prévia antes de salvar). */
  const calcular = useCallback((cfg: ConfigMatriz): VeiculoComMatriz[] => {
    if (!v.data || !prep || !r.data) return [];
    return v.data.map((x) => {
      const ve = x as VeiculoCompleto & { dados_estoque?: Record<string, unknown> | null };
      return { ...ve, matriz: calcularMatriz({ ...ve, dados_estoque: ve.dados_estoque ?? null }, prep.idx, cfg, r.data, prep.carregadas) };
    });
  }, [v.data, prep, r.data]);
  const lista = useMemo(() => (c.data ? calcular(c.data) : []), [c.data, calcular]);
  const erro = v.error ?? b.error ?? c.error ?? r.error;
  return { lista, calcular, carregando: v.isLoading || b.isLoading || c.isLoading || r.isLoading, erro: erro as Error | null, janela: prep?.idx.janela ?? null };
}
