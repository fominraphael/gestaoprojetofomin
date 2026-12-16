import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Certificado } from "@/lib/certificados";

export interface CertificadoForm {
  loja: string;
  cnpj: string;
  data_vencimento: string;
  ativo: boolean;
}

export const certificadosQuery = queryOptions({
  queryKey: ["certificados-digitais"],
  staleTime: 30_000,
  queryFn: async (): Promise<Certificado[]> => {
    const { data, error } = await supabase
      .from("certificados_digitais")
      .select("id, loja, cnpj, data_vencimento, ativo, ultima_notificacao_em")
      .order("data_vencimento")
      .order("loja");
    if (error) throw new Error(error.message);
    return data ?? [];
  },
});

export const emailAvisoQuery = queryOptions({
  queryKey: ["certificados-config"],
  staleTime: 30_000,
  queryFn: async (): Promise<string> => {
    const { data, error } = await supabase.from("certificados_config").select("email_notificacao").maybeSingle();
    if (error) throw new Error(error.message);
    return data?.email_notificacao ?? "";
  },
});

export async function salvarCertificado(id: string | null, form: CertificadoForm): Promise<void> {
  const linha = { ...form, loja: form.loja.trim() };
  const { error } = id
    ? await supabase.from("certificados_digitais").update(linha).eq("id", id)
    : await supabase.from("certificados_digitais").insert(linha);
  if (error) throw new Error(error.message);
}

export async function definirAtivo(id: string, ativo: boolean): Promise<void> {
  const { error } = await supabase.from("certificados_digitais").update({ ativo }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function excluirCertificado(id: string): Promise<void> {
  const { error } = await supabase.from("certificados_digitais").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function salvarEmailAviso(email: string): Promise<void> {
  const { error } = await supabase
    .from("certificados_config")
    .upsert({ id: true, email_notificacao: email.trim() });
  if (error) throw new Error(error.message);
}
