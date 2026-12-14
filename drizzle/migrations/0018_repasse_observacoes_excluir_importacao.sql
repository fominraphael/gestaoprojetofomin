ALTER TABLE public.repasse_veiculos ALTER COLUMN status_atual DROP NOT NULL;

CREATE TABLE public.repasse_observacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  veiculo_id uuid NOT NULL REFERENCES public.repasse_veiculos(id) ON DELETE CASCADE,
  placa text NOT NULL,
  texto text NOT NULL CHECK (length(btrim(texto)) BETWEEN 1 AND 2000),
  usuario_id uuid,
  usuario_nome text,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX repasse_observacoes_veiculo_idx ON public.repasse_observacoes (veiculo_id, criado_em DESC);
GRANT SELECT ON public.repasse_observacoes TO authenticated;
GRANT ALL ON public.repasse_observacoes TO service_role;
ALTER TABLE public.repasse_observacoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usuários do módulo leem observações" ON public.repasse_observacoes
  FOR SELECT TO authenticated USING ((select public.repasse_nivel()) >= 1);

CREATE OR REPLACE FUNCTION public.repasse_observacao_adicionar(_veiculo_id uuid, _texto text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare v_placa text; v_nome text; v_id uuid;
begin
  if public.repasse_nivel() < 1 then raise exception 'Sem acesso ao módulo REPASSE'; end if;
  if coalesce(btrim(_texto),'') = '' then raise exception 'Digite a observação'; end if;
  if length(btrim(_texto)) > 2000 then raise exception 'Observação muito longa (máx. 2000 caracteres)'; end if;
  select placa into v_placa from repasse_veiculos where id = _veiculo_id;
  if v_placa is null then raise exception 'Veículo não encontrado'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  insert into repasse_observacoes (veiculo_id, placa, texto, usuario_id, usuario_nome)
  values (_veiculo_id, v_placa, btrim(_texto), auth.uid(), v_nome) returning id into v_id;
  return v_id;
end $$;

CREATE OR REPLACE FUNCTION public.repasse_observacao_excluir(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
begin
  if public.repasse_nivel() < 1 then raise exception 'Sem acesso ao módulo REPASSE'; end if;
  delete from repasse_observacoes where id = _id;
end $$;
REVOKE EXECUTE ON FUNCTION public.repasse_observacao_adicionar(uuid, text) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.repasse_observacao_excluir(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.repasse_observacao_adicionar(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.repasse_observacao_excluir(uuid) TO authenticated;

-- Status AA: parâmetro de contexto. Importação normal mantém PENDENTE ANÚNCIO; exclusão usa vazio.
DO $$
DECLARE src text;
BEGIN
  src := pg_get_functiondef('public.repasse_atualizar_status(uuid)'::regprocedure);
  src := replace(src, 'public.repasse_atualizar_status(_imp uuid)', 'public.repasse_atualizar_status(_imp uuid, _vazio_sem_base boolean DEFAULT false)');
  src := replace(src, 'else ''PENDENTE ANÚNCIO'' end as novo', 'when _vazio_sem_base then null else ''PENDENTE ANÚNCIO'' end as novo');
  IF position('_vazio_sem_base then null' in src) = 0 THEN RAISE EXCEPTION 'não foi possível adaptar repasse_atualizar_status'; END IF;
  DROP FUNCTION public.repasse_atualizar_status(uuid);
  EXECUTE src;
END $$;
REVOKE EXECUTE ON FUNCTION public.repasse_atualizar_status(uuid, boolean) FROM public, anon, authenticated;

-- Excluir uma importação específica e reconstruir a visão atual a partir das remanescentes.
-- _linhas_estoque: quando a importação excluída é a de estoque vigente, o cliente envia as linhas
-- da importação de estoque que passa a ser a vigente, já mapeadas ({placa, dados, campos}).
CREATE OR REPLACE FUNCTION public.repasse_excluir_importacao(_imp uuid, _linhas_estoque jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
declare i record; v_vigente uuid; v_nova uuid; v_removidos int := 0;
begin
  if public.repasse_nivel() < 1 then raise exception 'Sem acesso ao módulo REPASSE'; end if;
  select * into i from repasse_importacoes where id = _imp for update;
  if not found then raise exception 'Importação não encontrada'; end if;

  select id into v_vigente from repasse_importacoes
   where tipo_base = i.tipo_base and status_processamento in ('processado','processado_com_alertas')
   order by iniciado_em desc limit 1;
  select id into v_nova from repasse_importacoes
   where tipo_base = i.tipo_base and status_processamento in ('processado','processado_com_alertas') and id <> _imp
   order by iniciado_em desc limit 1;

  if v_vigente is not distinct from _imp then
    if i.tipo_base = 'estoque' then
      create temp table _ne on commit drop as
      select distinct on (pn) pn, dados, campos from (
        select public.repasse_normalizar_placa(t.r->>'placa') as pn, coalesce(t.r->'dados','{}'::jsonb) as dados,
               coalesce(t.r->'campos','{}'::jsonb) as campos, t.ord
        from jsonb_array_elements(case when v_nova is null then '[]'::jsonb else coalesce(_linhas_estoque,'[]'::jsonb) end) with ordinality t(r, ord)
      ) x where pn ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$' order by pn, ord;

      -- Veículos que deixam o estoque vigente por esta exclusão: apagados com classificação, preços, anúncios e observações.
      delete from repasse_veiculos v where v.ativo_no_estoque and not exists (select 1 from _ne n where n.pn = v.placa);
      get diagnostics v_removidos = row_count;

      update repasse_veiculos v set
        chassi = n.campos->>'chassi', chassi_resumido = n.campos->>'chassi_resumido', regional = n.campos->>'regional',
        loja = n.campos->>'loja', modelo = n.campos->>'modelo', ano_modelo = n.campos->>'ano_modelo', cor = n.campos->>'cor',
        km = (n.campos->>'km')::numeric, combustivel = n.campos->>'combustivel',
        dias_estoque = (n.campos->>'dias_estoque')::numeric::int, custo_total = (n.campos->>'custo_total')::numeric,
        valor_custo = (n.campos->>'valor_custo')::numeric, valor_anunciado = (n.campos->>'valor_anunciado')::numeric,
        fipe = (n.campos->>'fipe')::numeric, perc_fipe = (n.campos->>'perc_fipe')::numeric, codigo_fipe = n.campos->>'codigo_fipe',
        fotos_qtd = (n.campos->>'fotos_qtd')::numeric::int, leads_60 = (n.campos->>'leads_60')::numeric::int,
        classificacao_origem = n.campos->>'classificacao', finalidade = n.campos->>'finalidade', origem = n.campos->>'origem',
        acao_origem = n.campos->>'acao', status_estoque = n.campos->>'status_estoque', dados_estoque = n.dados,
        ativo_no_estoque = true, saiu_estoque_em = null, ultima_importacao_id = v_nova,
        ultima_importacao_em = (select concluido_em from repasse_importacoes where id = v_nova), atualizado_em = now()
      from _ne n where v.placa = n.pn;
      -- Placas da importação anterior que não estão ativas não são recriadas aqui: não há como recuperar
      -- dados apagados; só voltam numa nova importação, com novo cálculo.
    else
      delete from repasse_base_registros where tipo = i.tipo_base;
      if v_nova is not null then
        insert into repasse_base_registros (tipo, placa, dados, importacao_id)
        select distinct on (placa_normalizada) i.tipo_base, placa_normalizada, dados_originais, v_nova
        from repasse_importacao_registros
        where importacao_id = v_nova and placa_normalizada ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'
        order by placa_normalizada, id;
      end if;
    end if;
  end if;

  delete from repasse_inconsistencias where importacao_id = _imp;
  delete from repasse_importacoes where id = _imp;
  perform public.repasse_atualizar_status(null, true);
  return jsonb_build_object('tipo', i.tipo_base, 'era_vigente', v_vigente is not distinct from _imp,
    'nova_vigente', v_nova, 'veiculos_removidos', v_removidos);
end $$;
REVOKE EXECUTE ON FUNCTION public.repasse_excluir_importacao(uuid, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.repasse_excluir_importacao(uuid, jsonb) TO authenticated;