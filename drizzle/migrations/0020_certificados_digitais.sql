CREATE TABLE public.certificados_digitais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  loja text NOT NULL,
  cnpj text NOT NULL,
  data_vencimento date NOT NULL,
  ativo boolean NOT NULL DEFAULT true,
  ultima_notificacao_em date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.certificados_digitais TO authenticated;
GRANT ALL ON public.certificados_digitais TO service_role;
ALTER TABLE public.certificados_digitais ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins gerenciam certificados" ON public.certificados_digitais FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX certificados_digitais_vencimento_idx ON public.certificados_digitais (data_vencimento) WHERE ativo;
CREATE TRIGGER certificados_digitais_updated_at BEFORE UPDATE ON public.certificados_digitais
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.certificados_config (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  email_notificacao text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.certificados_config TO authenticated;
GRANT ALL ON public.certificados_config TO service_role;
ALTER TABLE public.certificados_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins gerenciam config de certificados" ON public.certificados_config FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE TRIGGER certificados_config_updated_at BEFORE UPDATE ON public.certificados_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.certificados_config (id, email_notificacao) VALUES (true, 'GestaoAdministrativaSeminovos@aguiabranca.com.br');

INSERT INTO public.certificados_digitais (loja, cnpj, data_vencimento) VALUES
('Kuruma Sia','00.827.783/0041-79','2026-01-20'),
('Kuruma Lexus','00.827.783/0042-50','2026-12-09'),
('Kuruma Seminovos Sia1','00.827.783/0043-30','2026-12-09'),
('Kuruma Seminovos sia2','00.827.783/0044-11','2026-12-09'),
('Kuruma Taguatinga','00.827.783/0045-00','2026-12-09'),
('Kuruma Epia','00.827.783/0046-83','2026-12-09'),
('Kuruma Lexus Aeroporto','00.827.783/0052-21','2026-12-09'),
('Kuruma Gov. Valadares','00.827.783/0008-58','2026-12-09'),
('Kuruma Ipatinga','00.827.783/0009-39','2026-12-09'),
('Kuruma Manhuaçu','00.827.783/0010-72','2026-12-09'),
('Kurumá Muriaé','00.827.783/0011-53','2026-12-09'),
('Kurumá Juiz de Fora','00.827.783/0032-88','2026-12-09'),
('EV Asa Norte','45.901.867/0015-51','2026-12-09'),
('EV Vitória','45.901.867/0001-56','2026-12-09'),
('EV Vila Velha','45.901.867/0003-18','2026-12-09'),
('EV Guarapari','45.901.867/0034-14','2026-12-09'),
('EV Barão (BH)','45.901.867/0002-37','2026-12-09'),
('EV Varginha','45.901.867/0031-71','2026-12-09'),
('EV Patos','45.901.867/0032-52','2026-12-09'),
('EV Nova Lima','45.901.867/0035-03','2026-12-29'),
('Jeep RAM Vitoria Leitão da Silva','11.277.336/0008-99','2026-12-29'),
('Jeep Juiz de Fora','11.277.336/0011-94','2026-12-29'),
('Jeep Petropolis','11.277.336/0010-03','2026-12-29'),
('Jeep Nova Friburgo','11.277.336/0015-18','2026-12-29'),
('EV Fernando Ferrar','45.901.867/0041-43','2027-01-26'),
('Denza Vitória','45.901.867/0042-24','2027-01-26'),
('Kurumá Vitória','00.827.783/0001-81','2027-02-11'),
('Kurumá Lexus','00.827.783/0036-01','2027-02-11'),
('AB BH (Carandai)','07.124.577/0001-54','2027-02-11'),
('EV Serra','45.901.867/0017-13','2027-02-11'),
('EV Jatai','45.901.867/0020-19','2027-02-11'),
('EV Raja BH','45.901.867/0016-32','2027-02-11'),
('EV Divinopolis','45.901.867/0018-02','2027-02-11'),
('EV Montes Claros','45.901.867/0019-85','2027-02-11'),
('EV Gov Valadares','45.901.867/0021-08','2027-02-11'),
('Jeep Vitória Avenida Vitória','11.277.336/0001-12','2027-02-11'),
('Vitoria Motors Mercedes','01.465.864/0001-41','2027-02-11'),
('Kuruma Aeroporto','00.827.783/0048-45','2027-04-07'),
('AB Sete Lagoas','07.124.577/0004-05','2027-04-07'),
('AB Contagem','07.124.577/0005-88','2027-04-07'),
('EV Goiânia','45.901.867/0006-60','2027-04-07'),
('EV Aparecida de Goiania','45.901.867/0022-80','2027-04-07'),
('EV Pampulha (BH2)','45.901.867/0012-09','2027-04-07'),
('AB Pampulha','07.124.577/0002-35','2027-08-04'),
('AB BH Lexus','07.124.577/0006-69','2027-08-04'),
('EV Linhares','45.901.867/0037-67','2027-08-04'),
('EV Anápolis','45.901.867/0007-41','2027-08-04'),
('EV Rio Verde','45.901.867/0008-22','2027-08-04'),
('EV Juiz de Fora','45.901.867/0005-80','2027-08-04'),
('EV Uberlândia','45.901.867/0004-07','2027-08-04'),
('EV Ipatinga','45.901.867/0009-03','2027-08-04'),
('EV Poços de Calda','45.901.867/0011-28','2027-08-04'),
('EV Pouso Alegre','45.901.867/0010-47','2027-08-04'),
('EV Cachoeiro','45.901.867/0026-04','2027-08-27'),
('Aparecida Seminovos','45.901.867/0028-76','2027-08-27'),
('EV Itumbiara','45.901.867/0027-95','2027-08-27'),
('Jeep Colatina','11.277.336/0016-07','2027-08-27'),
('Jeep Guarapari','11.277.336/0009-70','2027-08-27'),
('Kurumá Linhares','00.827.783/0004-24','2027-09-01'),
('Kuruma Vila Velha','00.827.783/0005-05','2027-09-01'),
('Kurumá Cachoeiro','00.827.783/0019-00','2027-09-01'),
('Kurumá Serra','00.827.783/0020-44','2027-09-01'),
('Kurumá Colatina','00.827.783/0021-25','2027-09-01'),
('Kurumá Uberlândia João Pinheiro (1)','00.827.783/0028-00','2027-09-01'),
('Kurumá Uberaba','00.827.783/0029-82','2027-09-01'),
('Kurumá Uberlândia João Naves (2)','00.827.783/0030-16','2027-09-01'),
('Kurumá Patos de Minas','00.827.783/0031-05','2027-09-01'),
('EV Sia','45.901.867/0014-70','2027-09-01'),
('EV Catalão','45.901.867/0033-33','2027-09-01'),
('EV Uberaba','45.901.867/0013-90','2027-09-01'),
('Jeep Vila Velha','11.277.336/0007-08','2027-09-01'),
('Jeep Serra','11.277.336/0003-84','2027-09-01'),
('Jeep Linhares','11.277.336/0004-65','2027-09-01'),
('Jeep Cachoeiro','11.277.336/0006-27','2027-09-01');
