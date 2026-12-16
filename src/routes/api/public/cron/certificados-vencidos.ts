import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { certificadosParaAvisar, diasVencido, formatarDataBR, hojeSaoPaulo } from "@/lib/certificados";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/**
 * Rotina diária: envia um único e-mail com todos os certificados ativos
 * vencidos ou vencendo hoje. Repete todos os dias até a data ser atualizada.
 * Só aceita chamadas do agendador (segredo gerenciado).
 */
export const Route = createFileRoute("/api/public/cron/certificados-vencidos")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const negado = await authenticateCronRequest(request);
        if (negado) return negado;

        const iniciadoEm = new Date().toISOString();
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const registrar = async (status: string, detalhes: Record<string, unknown>) => {
          await supabaseAdmin.from("cron_log").insert({
            job_name: "certificados_vencidos",
            status,
            detalhes: detalhes as never,
            iniciado_em: iniciadoEm,
            finalizado_em: new Date().toISOString(),
          });
        };

        try {
          const hoje = hojeSaoPaulo();
          const [cfg, certs] = await Promise.all([
            supabaseAdmin.from("certificados_config").select("email_notificacao").maybeSingle(),
            supabaseAdmin
              .from("certificados_digitais")
              .select("id, loja, cnpj, data_vencimento, ativo")
              .eq("ativo", true)
              .lte("data_vencimento", hoje),
          ]);
          if (cfg.error) throw cfg.error;
          if (certs.error) throw certs.error;

          const pendentes = certificadosParaAvisar(certs.data ?? [], hoje);
          const destinatario = cfg.data?.email_notificacao?.trim();

          if (pendentes.length === 0) {
            await registrar("ok", { hoje, vencidos: 0, enviado: false });
            return json({ ok: true, vencidos: 0, enviado: false });
          }
          if (!destinatario) {
            await registrar("erro", { hoje, vencidos: pendentes.length, motivo: "sem_destinatario" });
            return json({ ok: false, error: "E-mail de aviso não configurado" }, 422);
          }

          const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
          const resultado = await sendTemplateEmail("certificados-vencidos", destinatario, {
            // Uma chave por dia: nova tentativa no mesmo dia não duplica o aviso.
            idempotencyKey: `certificados-vencidos-${hoje}`,
            templateData: {
              data: formatarDataBR(hoje),
              certificados: pendentes.map((c) => ({
                loja: c.loja,
                cnpj: c.cnpj,
                vencimento: formatarDataBR(c.data_vencimento),
                dias: diasVencido(c.data_vencimento, hoje),
              })),
            },
          });

          if (resultado.sent) {
            const { error } = await supabaseAdmin
              .from("certificados_digitais")
              .update({ ultima_notificacao_em: hoje })
              .in("id", pendentes.map((c) => c.id));
            if (error) throw error;
          }

          const detalhes = {
            hoje,
            vencidos: pendentes.length,
            enviado: resultado.sent,
            ...(resultado.sent ? {} : { motivo: resultado.reason }),
          };
          await registrar(resultado.sent ? "ok" : "erro", detalhes);
          return json({ ok: resultado.sent, ...detalhes });
        } catch (e) {
          const mensagem = e instanceof Error ? e.message : "Erro desconhecido";
          console.error("[cron] certificados_vencidos", mensagem);
          await registrar("erro", { mensagem }).catch(() => undefined);
          return json({ ok: false, error: "Falha ao enviar o aviso" }, 500);
        }
      },
    },
  },
});
