CREATE OR REPLACE FUNCTION public.repasse_importar(_tipo text, _arquivo text, _referencia date, _linhas jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_imp uuid; v_uid uuid := auth.uid(); v_nome text;
  v_lidas int; v_validas int; v_invalidas int; v_dups int; v_sem_modelo int;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para importar bases do REPASSE'; end if;
  if _tipo not in ('estoque','vendidos','oferta','ativos') then raise exception 'Tipo de base inválido: %', _tipo; end if;
  if jsonb_typeof(_linhas) is distinct from 'array' then raise exception 'Linhas inválidas'; end if;

  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = v_uid;
  insert into repasse_importacoes (tipo_base, nome_arquivo, data_referencia, usuario_id, usuario_nome)
  values (_tipo, _arquivo, _referencia, v_uid, v_nome) returning id into v_imp;

  create temp table _rp on commit drop as
  select t.ord, t.r->>'placa' as placa_original,
    public.repasse_normalizar_placa(t.r->>'placa') as pn,
    coalesce(t.r->'dados', '{}'::jsonb) as dados,
    coalesce(t.r->'campos', '{}'::jsonb) as campos
  from jsonb_array_elements(_linhas) with ordinality as t(r, ord);
  alter table _rp add column valida boolean, add column dup boolean;
  update _rp set valida = coalesce(pn ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$', false) where true;
  update _rp x set dup = (select count(*) from _rp y where y.valida and y.pn = x.pn) > 1 where x.valida;

  select count(*), count(*) filter (where valida), count(*) filter (where not valida),
         count(distinct pn) filter (where dup)
    into v_lidas, v_validas, v_invalidas, v_dups from _rp;

  if _tipo = 'estoque' and v_validas = 0 then
    raise exception 'Nenhuma placa válida na base de estoque; a última visão válida foi mantida';
  end if;

  insert into repasse_importacao_registros (importacao_id, placa_original, placa_normalizada, dados_originais, registro_valido, mensagens)
  select v_imp, placa_original, pn, dados, valida and not coalesce(dup,false),
    array_remove(array[
      case when not valida then 'Placa inválida' end,
      case when dup then 'Placa duplicada na base' end], null)
  from _rp order by ord;

  delete from repasse_inconsistencias where origem = 'importacao' and tipo_base = _tipo;
  insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
  select 'importacao', _tipo, 'placa_invalida', coalesce(placa_original, '(vazia)'), 'Linha ' || ord || ': placa sem padrão de 7 caracteres', v_imp
  from _rp where not valida;
  insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
  select 'importacao', _tipo, 'placa_duplicada', pn, count(*) || ' linhas com a mesma placa — não consolidada', v_imp
  from _rp where dup group by pn;

  if _tipo = 'estoque' then
    insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
    select 'importacao', _tipo, 'campo_obrigatorio', pn, 'Modelo não informado', v_imp
    from _rp where valida and not dup and coalesce(campos->>'modelo','') = '';
    get diagnostics v_sem_modelo = row_count;

    insert into repasse_veiculos as v (placa, chassi, chassi_resumido, regional, loja, modelo, ano_modelo, cor, km, combustivel,
      dias_estoque, custo_total, valor_custo, valor_anunciado, fipe, perc_fipe, codigo_fipe, fotos_qtd, leads_60,
      classificacao_origem, finalidade, origem, acao_origem, dados_estoque, ativo_no_estoque, ultima_importacao_id, ultima_importacao_em)
    select pn, campos->>'chassi', campos->>'chassi_resumido', campos->>'regional', campos->>'loja', campos->>'modelo',
      campos->>'ano_modelo', campos->>'cor', (campos->>'km')::numeric, campos->>'combustivel',
      (campos->>'dias_estoque')::numeric::int, (campos->>'custo_total')::numeric, (campos->>'valor_custo')::numeric,
      (campos->>'valor_anunciado')::numeric, (campos->>'fipe')::numeric, (campos->>'perc_fipe')::numeric,
      campos->>'codigo_fipe', (campos->>'fotos_qtd')::numeric::int, (campos->>'leads_60')::numeric::int,
      campos->>'classificacao', campos->>'finalidade', campos->>'origem', campos->>'acao', dados, true, v_imp, now()
    from _rp where valida and not dup
    on conflict (placa) do update set
      chassi = excluded.chassi, chassi_resumido = excluded.chassi_resumido, regional = excluded.regional,
      loja = excluded.loja, modelo = excluded.modelo, ano_modelo = excluded.ano_modelo, cor = excluded.cor,
      km = excluded.km, combustivel = excluded.combustivel, dias_estoque = excluded.dias_estoque,
      custo_total = excluded.custo_total, valor_custo = excluded.valor_custo, valor_anunciado = excluded.valor_anunciado,
      fipe = excluded.fipe, perc_fipe = excluded.perc_fipe, codigo_fipe = excluded.codigo_fipe,
      fotos_qtd = excluded.fotos_qtd, leads_60 = excluded.leads_60, classificacao_origem = excluded.classificacao_origem,
      finalidade = excluded.finalidade, origem = excluded.origem, acao_origem = excluded.acao_origem,
      dados_estoque = excluded.dados_estoque, ativo_no_estoque = true,
      ultima_importacao_id = excluded.ultima_importacao_id, ultima_importacao_em = excluded.ultima_importacao_em,
      atualizado_em = now();

    update repasse_veiculos set ativo_no_estoque = false, atualizado_em = now()
    where ativo_no_estoque and placa not in (select pn from _rp where valida);
  else
    delete from repasse_base_registros where tipo = _tipo;
    insert into repasse_base_registros (tipo, placa, dados, importacao_id)
    select distinct on (pn) _tipo, pn, dados, v_imp from _rp where valida order by pn, ord;
  end if;

  perform public.repasse_atualizar_status(v_imp);

  update repasse_importacoes set
    linhas_lidas = v_lidas, placas_validas = v_validas, placas_invalidas = v_invalidas, placas_duplicadas = v_dups,
    status_processamento = case when v_invalidas > 0 or v_dups > 0 or coalesce(v_sem_modelo,0) > 0 then 'processado_com_alertas' else 'processado' end,
    concluido_em = now()
  where id = v_imp;
  return v_imp;
end $function$;

CREATE OR REPLACE FUNCTION public.repasse_definir_regra_ativa(_tipo text, _id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if public.repasse_nivel() < 4 then raise exception 'Somente Administrador configura regras'; end if;
  if _tipo = 'classificacao' then
    update repasse_regras_classificacao set ativo = (id = _id) where true;
  elsif _tipo = 'preco' then
    update repasse_regras_preco set ativo = (id = _id) where true;
  else raise exception 'Tipo inválido'; end if;
end $function$;