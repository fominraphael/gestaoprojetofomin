alter table public.repasse_veiculos
  add column if not exists participacoes_atuais numeric,
  add column if not exists participacoes_invalida boolean not null default false,
  add column if not exists valor_anunciado_aa numeric,
  add column if not exists status_estoque text,
  add column if not exists saiu_estoque_em timestamptz;

create table public.repasse_alertas (
  id uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.repasse_veiculos(id) on delete cascade,
  placa text not null,
  tipo text not null check (tipo in ('participacoes_divergentes','vendido_voltou_ativos','vendido_status_estoque')),
  chave text not null default '',
  detalhe text,
  ativo boolean not null default true,
  ciente_em timestamptz, ciente_por uuid, ciente_por_nome text, ciente_observacao text,
  criado_em timestamptz not null default now(),
  resolvido_em timestamptz
);
create unique index repasse_alertas_ativo_uq on public.repasse_alertas (veiculo_id, tipo) where ativo;
create index repasse_alertas_veic_idx on public.repasse_alertas (veiculo_id);
grant select on public.repasse_alertas to authenticated;
grant all on public.repasse_alertas to service_role;
alter table public.repasse_alertas enable row level security;
create policy "Repasse: leitura alertas" on public.repasse_alertas for select to authenticated
  using ((select public.repasse_nivel()) >= 1);

create or replace function public.repasse_alerta_ciente(_id uuid, _observacao text)
returns void language plpgsql security definer set search_path = public as $$
declare v_nome text;
begin
  if public.repasse_nivel() < 1 then raise exception 'Sem acesso ao módulo REPASSE'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  update repasse_alertas set ciente_em = now(), ciente_por = auth.uid(), ciente_por_nome = v_nome,
    ciente_observacao = nullif(trim(coalesce(_observacao,'')), '')
  where id = _id and ativo;
  if not found then raise exception 'Alerta não encontrado ou já resolvido'; end if;
end $$;
revoke execute on function public.repasse_alerta_ciente(uuid, text) from public, anon;
grant execute on function public.repasse_alerta_ciente(uuid, text) to authenticated;

create or replace function public.repasse_atualizar_status(_imp uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  with b as (
    select v.id, v.status_atual as antigo, v.bases_encontradas as bases_antigas, array_remove(array[
      case when exists (select 1 from repasse_base_registros r where r.tipo='vendidos' and r.placa=v.placa) then 'vendidos' end,
      case when exists (select 1 from repasse_base_registros r where r.tipo='oferta' and r.placa=v.placa) then 'oferta' end,
      case when exists (select 1 from repasse_base_registros r where r.tipo='ativos' and r.placa=v.placa) then 'ativos' end
    ], null) as bases
    from repasse_veiculos v where v.ativo_no_estoque
  ), n as (
    select id, antigo, bases,
      case when 'vendidos' = any(bases) then 'VENDIDO'
           when 'oferta' = any(bases) then 'EM OFERTA'
           when 'ativos' = any(bases) then 'ATIVO'
           else 'PENDENTE ANÚNCIO' end as novo
    from b
  ), h as (
    insert into repasse_status_historico (veiculo_id, status_anterior, status_novo, bases_encontradas, importacao_id)
    select id, antigo, novo, bases, _imp from n
    where antigo is distinct from novo
       or not exists (select 1 from repasse_status_historico s where s.veiculo_id = n.id)
    returning 1
  )
  update repasse_veiculos v set status_atual = n.novo, bases_encontradas = n.bases,
    alertas = case when coalesce(array_length(n.bases,1),0) > 1
      then jsonb_build_array('Placa encontrada simultaneamente em bases conflitantes: ' || array_to_string(n.bases, ', '))
      else '[]'::jsonb end,
    atualizado_em = now()
  from n where v.id = n.id;

  -- Participações atuais e Valor Anunciado AA (Em Oferta prevalece sobre Ativos; ausente nas duas = 0).
  drop table if exists _pt;
  create temp table _pt on commit drop as
  select v.id, v.placa, v.bases_encontradas as bases,
    o.dados->>'__participacoes' as p_of, a.dados->>'__participacoes' as p_at,
    o.dados->>'__valor_inicial' as vi, (o.id is not null) as em_of, (a.id is not null) as em_at
  from repasse_veiculos v
  left join repasse_base_registros o on o.tipo='oferta' and o.placa=v.placa
  left join repasse_base_registros a on a.tipo='ativos' and a.placa=v.placa
  where v.ativo_no_estoque;

  update repasse_veiculos v set
    participacoes_atuais = case
      when p.em_of then case when p.p_of ~ '^\d+(\.\d+)?$' then p.p_of::numeric end
      when p.em_at then case when p.p_at ~ '^\d+(\.\d+)?$' then p.p_at::numeric end
      else 0 end,
    participacoes_invalida = case when p.em_of then coalesce(p.p_of,'') !~ '^\d+(\.\d+)?$'
      when p.em_at then coalesce(p.p_at,'') !~ '^\d+(\.\d+)?$' else false end,
    valor_anunciado_aa = case when p.em_of and p.vi ~ '^\d+(\.\d+)?$' and p.vi::numeric > 0 then p.vi::numeric end
  from _pt p where v.id = p.id;

  delete from repasse_inconsistencias where origem = 'cruzamento';
  insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
  select 'cruzamento', case when p.em_of then 'oferta' else 'ativos' end, 'participacoes_invalidas', p.placa,
    'Qtde Part. Avaliações vazia ou não numérica: "' || coalesce(case when p.em_of then p.p_of else p.p_at end, '') || '" — preço não calculado', _imp
  from _pt p join repasse_veiculos v on v.id = p.id where v.participacoes_invalida;
  insert into repasse_inconsistencias (origem, tipo, placa, detalhe, importacao_id)
  select 'cruzamento', 'bases_conflitantes', v.placa, 'Encontrada em: ' || array_to_string(v.bases_encontradas, ', '), _imp
  from repasse_veiculos v where v.ativo_no_estoque and coalesce(array_length(v.bases_encontradas,1),0) > 1;
  insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
  select 'cruzamento', r.tipo, 'auxiliar_sem_estoque', r.placa, 'Placa da base ' || r.tipo || ' não existe no estoque REPASSE atual', _imp
  from repasse_base_registros r
  where not exists (select 1 from repasse_veiculos v where v.placa = r.placa and v.ativo_no_estoque);
  insert into repasse_inconsistencias (origem, tipo_base, tipo, placa, detalhe, importacao_id)
  select 'cruzamento', r.tipo, 'chassi_divergente', v.placa,
    'Chassi no estoque: ' || v.chassi || ' · na base ' || r.tipo || ': ' || (r.dados->>'__chassi'), _imp
  from repasse_base_registros r join repasse_veiculos v on v.placa = r.placa and v.ativo_no_estoque
  where coalesce(v.chassi,'') <> '' and coalesce(r.dados->>'__chassi','') <> ''
    and upper(v.chassi) <> upper(r.dados->>'__chassi');

  -- Alertas informativos: situação válida agora (veículo, tipo, chave).
  drop table if exists _al;
  create temp table _al on commit drop as
  select p.id as veiculo_id, p.placa, 'participacoes_divergentes'::text as tipo, p.p_of || '|' || p.p_at as chave,
    'Em Oferta: ' || p.p_of || ' · Ativos: ' || p.p_at as detalhe
  from _pt p where p.em_of and p.em_at and p.p_of ~ '^\d+(\.\d+)?$' and p.p_at ~ '^\d+(\.\d+)?$' and p.p_of::numeric <> p.p_at::numeric
  union all
  select v.id, v.placa, 'vendido_voltou_ativos', 'vendido_ativos', 'Estava em Vendidos e apareceu em Ativos'
  from repasse_veiculos v join _pt p on p.id = v.id
  where 'ativos' = any(v.bases_encontradas) and (
    ('vendidos' = any(p.bases) and not ('ativos' = any(p.bases)))
    or exists (select 1 from repasse_alertas x where x.veiculo_id = v.id and x.tipo = 'vendido_voltou_ativos' and x.ativo))
  union all
  select v.id, v.placa, 'vendido_status_estoque', lower(regexp_replace(trim(coalesce(v.status_estoque,'')), '\s+', ' ', 'g')),
    'Status Estoque atual: ' || coalesce(nullif(trim(v.status_estoque),''), '(vazio)')
  from repasse_veiculos v
  where v.ativo_no_estoque and 'vendidos' = any(v.bases_encontradas)
    and lower(regexp_replace(trim(coalesce(v.status_estoque,'')), '\s+', ' ', 'g')) <> 'em pedido';

  update repasse_alertas x set ativo = false, resolvido_em = now()
  where x.ativo and not exists (select 1 from _al a where a.veiculo_id = x.veiculo_id and a.tipo = x.tipo and a.chave = x.chave);
  insert into repasse_alertas (veiculo_id, placa, tipo, chave, detalhe)
  select a.veiculo_id, a.placa, a.tipo, a.chave, a.detalhe from _al a
  where not exists (select 1 from repasse_alertas x where x.veiculo_id = a.veiculo_id and x.tipo = a.tipo and x.ativo);
end $$;
revoke execute on function public.repasse_atualizar_status(uuid) from public, anon, authenticated;

drop function if exists public.repasse_importar(text, text, date, jsonb);
create or replace function public.repasse_importar(_tipo text, _arquivo text, _referencia date, _linhas jsonb, _mensagens jsonb default '[]'::jsonb)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare
  v_imp uuid; v_uid uuid := auth.uid(); v_nome text;
  v_lidas int; v_validas int; v_invalidas int; v_dups int; v_sem_modelo int;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para importar bases do REPASSE'; end if;
  if _tipo not in ('estoque','vendidos','oferta','ativos') then raise exception 'Tipo de base inválido: %', _tipo; end if;
  if jsonb_typeof(_linhas) is distinct from 'array' then raise exception 'Linhas inválidas'; end if;

  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = v_uid;
  insert into repasse_importacoes (tipo_base, nome_arquivo, data_referencia, usuario_id, usuario_nome, mensagens)
  values (_tipo, _arquivo, _referencia, v_uid, v_nome, coalesce(_mensagens, '[]'::jsonb)) returning id into v_imp;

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
      classificacao_origem, finalidade, origem, acao_origem, status_estoque, dados_estoque, ativo_no_estoque, saiu_estoque_em,
      ultima_importacao_id, ultima_importacao_em)
    select pn, campos->>'chassi', campos->>'chassi_resumido', campos->>'regional', campos->>'loja', campos->>'modelo',
      campos->>'ano_modelo', campos->>'cor', (campos->>'km')::numeric, campos->>'combustivel',
      (campos->>'dias_estoque')::numeric::int, (campos->>'custo_total')::numeric, (campos->>'valor_custo')::numeric,
      (campos->>'valor_anunciado')::numeric, (campos->>'fipe')::numeric, (campos->>'perc_fipe')::numeric,
      campos->>'codigo_fipe', (campos->>'fotos_qtd')::numeric::int, (campos->>'leads_60')::numeric::int,
      campos->>'classificacao', campos->>'finalidade', campos->>'origem', campos->>'acao', campos->>'status_estoque',
      dados, true, null, v_imp, now()
    from _rp where valida and not dup
    on conflict (placa) do update set
      chassi = excluded.chassi, chassi_resumido = excluded.chassi_resumido, regional = excluded.regional,
      loja = excluded.loja, modelo = excluded.modelo, ano_modelo = excluded.ano_modelo, cor = excluded.cor,
      km = excluded.km, combustivel = excluded.combustivel, dias_estoque = excluded.dias_estoque,
      custo_total = excluded.custo_total, valor_custo = excluded.valor_custo, valor_anunciado = excluded.valor_anunciado,
      fipe = excluded.fipe, perc_fipe = excluded.perc_fipe, codigo_fipe = excluded.codigo_fipe,
      fotos_qtd = excluded.fotos_qtd, leads_60 = excluded.leads_60, classificacao_origem = excluded.classificacao_origem,
      finalidade = excluded.finalidade, origem = excluded.origem, acao_origem = excluded.acao_origem,
      status_estoque = excluded.status_estoque,
      dados_estoque = excluded.dados_estoque, ativo_no_estoque = true, saiu_estoque_em = null,
      ultima_importacao_id = excluded.ultima_importacao_id, ultima_importacao_em = excluded.ultima_importacao_em,
      atualizado_em = now();

    update repasse_veiculos set ativo_no_estoque = false, saiu_estoque_em = now(), atualizado_em = now()
    where ativo_no_estoque and placa not in (select pn from _rp where valida);
  else
    delete from repasse_base_registros where tipo = _tipo;
    insert into repasse_base_registros (tipo, placa, dados, importacao_id)
    select distinct on (pn) _tipo, pn, dados, v_imp from _rp where valida order by pn, ord;
  end if;

  perform public.repasse_atualizar_status(v_imp);

  update repasse_importacoes set
    linhas_lidas = v_lidas, placas_validas = v_validas, placas_invalidas = v_invalidas, placas_duplicadas = v_dups,
    status_processamento = case when v_invalidas > 0 or v_dups > 0 or coalesce(v_sem_modelo,0) > 0
      or jsonb_array_length(coalesce(_mensagens,'[]'::jsonb)) > 0 then 'processado_com_alertas' else 'processado' end,
    concluido_em = now()
  where id = v_imp;
  return v_imp;
end $function$;
revoke execute on function public.repasse_importar(text, text, date, jsonb, jsonb) from public, anon;
grant execute on function public.repasse_importar(text, text, date, jsonb, jsonb) to authenticated;