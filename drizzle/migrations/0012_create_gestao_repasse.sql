
create table public.repasse_perfis (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  perfil text not null check (perfil in ('visualizador','operador','gestor','administrador')),
  atualizado_por uuid,
  atualizado_em timestamptz not null default now()
);

create or replace function public.repasse_nivel()
returns integer language sql stable security definer set search_path = public as $$
  select case
    when public.has_role(auth.uid(), 'admin'::public.app_role) then 4
    when not public.has_modulo('gestao-repasse') then 0
    else coalesce((select case perfil when 'administrador' then 4 when 'gestor' then 3 when 'operador' then 2 else 1 end
                   from public.repasse_perfis where user_id = auth.uid()), 1)
  end
$$;
revoke execute on function public.repasse_nivel() from public, anon;
grant execute on function public.repasse_nivel() to authenticated, service_role;

create or replace function public.repasse_normalizar_placa(_p text)
returns text language sql immutable set search_path = public as $$
  select nullif(upper(regexp_replace(coalesce(_p,''), '[^A-Za-z0-9]', '', 'g')), '')
$$;

create table public.repasse_importacoes (
  id uuid primary key default gen_random_uuid(),
  tipo_base text not null check (tipo_base in ('estoque','vendidos','oferta','ativos')),
  nome_arquivo text,
  data_referencia date,
  usuario_id uuid,
  usuario_nome text,
  iniciado_em timestamptz not null default now(),
  concluido_em timestamptz,
  status_processamento text not null default 'processando' check (status_processamento in ('processando','processado','processado_com_alertas','erro')),
  linhas_lidas integer not null default 0,
  placas_validas integer not null default 0,
  placas_invalidas integer not null default 0,
  placas_duplicadas integer not null default 0,
  mensagens jsonb not null default '[]'::jsonb
);
create index repasse_importacoes_tipo_idx on public.repasse_importacoes (tipo_base, iniciado_em desc);

create table public.repasse_importacao_registros (
  id uuid primary key default gen_random_uuid(),
  importacao_id uuid not null references public.repasse_importacoes(id) on delete cascade,
  placa_original text,
  placa_normalizada text,
  dados_originais jsonb not null default '{}'::jsonb,
  registro_valido boolean not null default true,
  mensagens text[] not null default '{}'
);
create index repasse_imp_reg_imp_idx on public.repasse_importacao_registros (importacao_id);
create index repasse_imp_reg_placa_idx on public.repasse_importacao_registros (placa_normalizada);

create table public.repasse_base_registros (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('vendidos','oferta','ativos')),
  placa text not null,
  dados jsonb not null default '{}'::jsonb,
  importacao_id uuid references public.repasse_importacoes(id) on delete set null,
  unique (tipo, placa)
);
create index repasse_base_reg_placa_idx on public.repasse_base_registros (placa);
create index repasse_base_reg_imp_idx on public.repasse_base_registros (importacao_id);

create table public.repasse_veiculos (
  id uuid primary key default gen_random_uuid(),
  placa text not null unique,
  chassi text, chassi_resumido text,
  regional text, loja text, modelo text, ano_modelo text, cor text,
  km numeric, combustivel text, dias_estoque integer,
  custo_total numeric, valor_custo numeric, valor_anunciado numeric,
  fipe numeric, perc_fipe numeric, codigo_fipe text,
  fotos_qtd integer, leads_60 integer,
  classificacao_origem text, finalidade text, origem text, acao_origem text,
  dados_estoque jsonb not null default '{}'::jsonb,
  status_atual text not null default 'PENDENTE ANÚNCIO' check (status_atual in ('VENDIDO','EM OFERTA','ATIVO','PENDENTE ANÚNCIO')),
  bases_encontradas text[] not null default '{}',
  classificacao_atual text check (classificacao_atual in ('A','B','C','D')),
  pontuacao_atual numeric,
  memoria_classificacao jsonb,
  preco_sugerido_atual numeric,
  memoria_preco jsonb,
  preco_calculado_em timestamptz,
  preco_aprovado_atual numeric,
  preco_aprovacao_id uuid,
  situacao_preco text not null default 'SEM CÁLCULO' check (situacao_preco in ('SEM CÁLCULO','SUGERIDO','APROVADO','ALTERADO E APROVADO')),
  situacao_anuncio text not null default 'NÃO ENVIADO' check (situacao_anuncio in ('NÃO ENVIADO','À ANUNCIAR','ANUNCIADO')),
  aprovado_por uuid, aprovado_por_nome text, aprovado_em timestamptz,
  anunciado_por uuid, anunciado_por_nome text, anunciado_em timestamptz,
  alertas jsonb not null default '[]'::jsonb,
  ativo_no_estoque boolean not null default true,
  ultima_importacao_id uuid references public.repasse_importacoes(id) on delete set null,
  ultima_importacao_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index repasse_veiculos_ativo_idx on public.repasse_veiculos (ativo_no_estoque, situacao_anuncio);
create index repasse_veiculos_imp_idx on public.repasse_veiculos (ultima_importacao_id);

create table public.repasse_inconsistencias (
  id uuid primary key default gen_random_uuid(),
  origem text not null check (origem in ('importacao','cruzamento','estrategia')),
  tipo_base text,
  tipo text not null,
  placa text,
  detalhe text,
  importacao_id uuid references public.repasse_importacoes(id) on delete cascade,
  criado_em timestamptz not null default now()
);
create index repasse_inc_origem_idx on public.repasse_inconsistencias (origem, tipo_base);
create index repasse_inc_imp_idx on public.repasse_inconsistencias (importacao_id);

create table public.repasse_status_historico (
  id uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.repasse_veiculos(id) on delete cascade,
  status_anterior text, status_novo text not null,
  bases_encontradas text[] not null default '{}',
  importacao_id uuid references public.repasse_importacoes(id) on delete set null,
  alterado_em timestamptz not null default now()
);
create index repasse_sh_veic_idx on public.repasse_status_historico (veiculo_id, alterado_em desc);
create index repasse_sh_imp_idx on public.repasse_status_historico (importacao_id);

create table public.repasse_regras_classificacao (
  id uuid primary key default gen_random_uuid(),
  nome text not null, versao integer not null,
  vigencia_inicio date not null default current_date,
  configuracao jsonb not null default '{}'::jsonb,
  ativo boolean not null default false,
  criado_por uuid, criado_por_nome text,
  criado_em timestamptz not null default now()
);
create table public.repasse_regras_preco (
  id uuid primary key default gen_random_uuid(),
  nome text not null, versao integer not null,
  vigencia_inicio date not null default current_date,
  configuracao jsonb not null default '{}'::jsonb,
  ativo boolean not null default false,
  criado_por uuid, criado_por_nome text,
  criado_em timestamptz not null default now()
);

create table public.repasse_classificacoes_historico (
  id uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.repasse_veiculos(id) on delete cascade,
  regra_id uuid references public.repasse_regras_classificacao(id) on delete set null,
  classe_anterior text, classe text,
  pontuacao_final numeric,
  memoria_calculo jsonb not null default '{}'::jsonb,
  usuario_id uuid,
  calculado_em timestamptz not null default now()
);
create index repasse_ch_veic_idx on public.repasse_classificacoes_historico (veiculo_id, calculado_em desc);
create index repasse_ch_regra_idx on public.repasse_classificacoes_historico (regra_id);

create table public.repasse_precos_historico (
  id uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.repasse_veiculos(id) on delete cascade,
  regra_id uuid references public.repasse_regras_preco(id) on delete set null,
  tipo_registro text not null check (tipo_registro in ('sugestao','aprovacao')),
  preco_calculado numeric, preco_sugerido numeric,
  preco_anterior numeric, preco_aprovado numeric,
  tipo_aprovacao text check (tipo_aprovacao in ('APROVADO','ALTERADO E APROVADO')),
  memoria_calculo jsonb not null default '{}'::jsonb,
  usuario_id uuid, usuario_nome text,
  registrado_em timestamptz not null default now()
);
create index repasse_ph_veic_idx on public.repasse_precos_historico (veiculo_id, registrado_em desc);
create index repasse_ph_regra_idx on public.repasse_precos_historico (regra_id);

create table public.repasse_anuncios_historico (
  id uuid primary key default gen_random_uuid(),
  veiculo_id uuid not null references public.repasse_veiculos(id) on delete cascade,
  preco_aprovado_id uuid references public.repasse_precos_historico(id) on delete set null,
  preco_aprovado numeric,
  anunciado boolean not null default true,
  usuario_id uuid, usuario_nome text,
  marcado_em timestamptz not null default now()
);
create index repasse_ah_veic_idx on public.repasse_anuncios_historico (veiculo_id, marcado_em desc);
create index repasse_ah_preco_idx on public.repasse_anuncios_historico (preco_aprovado_id);
create index repasse_ah_dia_idx on public.repasse_anuncios_historico (marcado_em);

create table public.repasse_preferencias_usuario (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null,
  tela text not null,
  colunas_visiveis text[] not null default '{}',
  ordem_colunas text[] not null default '{}',
  filtros_salvos jsonb,
  atualizado_em timestamptz not null default now(),
  unique (usuario_id, tela)
);

-- Grants
grant select on public.repasse_perfis, public.repasse_importacoes, public.repasse_importacao_registros,
  public.repasse_base_registros, public.repasse_veiculos, public.repasse_inconsistencias,
  public.repasse_status_historico, public.repasse_regras_classificacao, public.repasse_regras_preco,
  public.repasse_classificacoes_historico, public.repasse_precos_historico, public.repasse_anuncios_historico
  to authenticated;
grant insert, update, delete on public.repasse_perfis to authenticated;
grant select, insert, update, delete on public.repasse_preferencias_usuario to authenticated;
grant all on public.repasse_perfis, public.repasse_importacoes, public.repasse_importacao_registros,
  public.repasse_base_registros, public.repasse_veiculos, public.repasse_inconsistencias,
  public.repasse_status_historico, public.repasse_regras_classificacao, public.repasse_regras_preco,
  public.repasse_classificacoes_historico, public.repasse_precos_historico, public.repasse_anuncios_historico,
  public.repasse_preferencias_usuario to service_role;

alter table public.repasse_perfis enable row level security;
alter table public.repasse_importacoes enable row level security;
alter table public.repasse_importacao_registros enable row level security;
alter table public.repasse_base_registros enable row level security;
alter table public.repasse_veiculos enable row level security;
alter table public.repasse_inconsistencias enable row level security;
alter table public.repasse_status_historico enable row level security;
alter table public.repasse_regras_classificacao enable row level security;
alter table public.repasse_regras_preco enable row level security;
alter table public.repasse_classificacoes_historico enable row level security;
alter table public.repasse_precos_historico enable row level security;
alter table public.repasse_anuncios_historico enable row level security;
alter table public.repasse_preferencias_usuario enable row level security;

create policy "Repasse: perfis leitura" on public.repasse_perfis for select to authenticated
  using (user_id = (select auth.uid()) or (select public.repasse_nivel()) >= 4);
create policy "Repasse: perfis inserir" on public.repasse_perfis for insert to authenticated
  with check ((select public.repasse_nivel()) >= 4);
create policy "Repasse: perfis alterar" on public.repasse_perfis for update to authenticated
  using ((select public.repasse_nivel()) >= 4) with check ((select public.repasse_nivel()) >= 4);
create policy "Repasse: perfis remover" on public.repasse_perfis for delete to authenticated
  using ((select public.repasse_nivel()) >= 4);

create policy "Repasse: leitura importacoes" on public.repasse_importacoes for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura registros" on public.repasse_importacao_registros for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura bases" on public.repasse_base_registros for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura veiculos" on public.repasse_veiculos for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura inconsistencias" on public.repasse_inconsistencias for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura status hist" on public.repasse_status_historico for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura regras class" on public.repasse_regras_classificacao for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura regras preco" on public.repasse_regras_preco for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura class hist" on public.repasse_classificacoes_historico for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura precos hist" on public.repasse_precos_historico for select to authenticated using ((select public.repasse_nivel()) >= 1);
create policy "Repasse: leitura anuncios hist" on public.repasse_anuncios_historico for select to authenticated using ((select public.repasse_nivel()) >= 1);

create index repasse_pref_usuario_idx on public.repasse_preferencias_usuario (usuario_id);
create policy "Repasse: prefs leitura" on public.repasse_preferencias_usuario for select to authenticated using (usuario_id = (select auth.uid()));
create policy "Repasse: prefs inserir" on public.repasse_preferencias_usuario for insert to authenticated with check (usuario_id = (select auth.uid()));
create policy "Repasse: prefs alterar" on public.repasse_preferencias_usuario for update to authenticated using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));
create policy "Repasse: prefs remover" on public.repasse_preferencias_usuario for delete to authenticated using (usuario_id = (select auth.uid()));

-- Recalcula status e inconsistências de cruzamento (interno)
create or replace function public.repasse_atualizar_status(_imp uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  with b as (
    select v.id, v.status_atual as antigo, array_remove(array[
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

  delete from repasse_inconsistencias where origem = 'cruzamento';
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
end $$;
revoke execute on function public.repasse_atualizar_status(uuid) from public, anon, authenticated;

-- Importação transacional de uma base
create or replace function public.repasse_importar(_tipo text, _arquivo text, _referencia date, _linhas jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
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
  update _rp set valida = coalesce(pn ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$', false);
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

    -- Saem da visão atual (histórico preservado); duplicadas não são desativadas silenciosamente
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
end $$;
revoke execute on function public.repasse_importar(text, text, date, jsonb) from public, anon;
grant execute on function public.repasse_importar(text, text, date, jsonb) to authenticated;

create or replace function public.repasse_registrar_falha(_tipo text, _arquivo text, _mensagem text, _linhas integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_nome text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão'; end if;
  if _tipo not in ('estoque','vendidos','oferta','ativos') then raise exception 'Tipo inválido'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  insert into repasse_importacoes (tipo_base, nome_arquivo, usuario_id, usuario_nome, status_processamento, linhas_lidas, mensagens, concluido_em)
  values (_tipo, _arquivo, auth.uid(), v_nome, 'erro', coalesce(_linhas,0), jsonb_build_array(left(coalesce(_mensagem,''), 1000)), now())
  returning id into v_id;
  return v_id;
end $$;
revoke execute on function public.repasse_registrar_falha(text, text, text, integer) from public, anon;
grant execute on function public.repasse_registrar_falha(text, text, text, integer) to authenticated;

-- Grava resultado do motor de classificação/preço
create or replace function public.repasse_gravar_estrategia(_itens jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare it jsonb; v record; n int := 0; v_preco numeric; v_classe text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para recalcular a estratégia'; end if;
  delete from repasse_inconsistencias where origem = 'estrategia';
  for it in select * from jsonb_array_elements(_itens) loop
    select * into v from repasse_veiculos where id = (it->>'veiculo_id')::uuid and ativo_no_estoque;
    if not found then continue; end if;
    v_classe := nullif(it->>'classe','');
    v_preco := (it->>'preco_sugerido')::numeric;
    if v_preco is not null and mod(v_preco, 1000) <> 500 then
      raise exception 'Preço sugerido % da placa % não termina em 500', v_preco, v.placa;
    end if;
    if v_classe is distinct from v.classificacao_atual then
      insert into repasse_classificacoes_historico (veiculo_id, regra_id, classe_anterior, classe, pontuacao_final, memoria_calculo, usuario_id)
      values (v.id, nullif(it->>'regra_classificacao_id','')::uuid, v.classificacao_atual, v_classe,
        (it->>'pontuacao')::numeric, coalesce(it->'memoria_classificacao','{}'::jsonb), auth.uid());
    end if;
    if v_preco is distinct from v.preco_sugerido_atual then
      insert into repasse_precos_historico (veiculo_id, regra_id, tipo_registro, preco_calculado, preco_sugerido, memoria_calculo, usuario_id)
      values (v.id, nullif(it->>'regra_preco_id','')::uuid, 'sugestao', (it->>'preco_calculado')::numeric, v_preco,
        coalesce(it->'memoria_preco','{}'::jsonb), auth.uid());
    end if;
    if coalesce(it->>'falha','') <> '' then
      insert into repasse_inconsistencias (origem, tipo, placa, detalhe) values ('estrategia', 'falha_calculo', v.placa, it->>'falha');
    end if;
    update repasse_veiculos set
      classificacao_atual = v_classe, pontuacao_atual = (it->>'pontuacao')::numeric,
      memoria_classificacao = it->'memoria_classificacao',
      preco_sugerido_atual = v_preco, memoria_preco = it->'memoria_preco', preco_calculado_em = now(),
      situacao_preco = case when situacao_preco in ('APROVADO','ALTERADO E APROVADO') then situacao_preco
                            when v_preco is null then 'SEM CÁLCULO' else 'SUGERIDO' end,
      atualizado_em = now()
    where id = v.id;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke execute on function public.repasse_gravar_estrategia(jsonb) from public, anon;
grant execute on function public.repasse_gravar_estrategia(jsonb) to authenticated;

create or replace function public.repasse_aprovar_preco(_veiculo_id uuid, _preco numeric)
returns uuid language plpgsql security definer set search_path = public as $$
declare v record; v_id uuid; v_tipo text; v_nome text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Somente Gestor ou Administrador pode aprovar preços'; end if;
  if _preco is null or _preco <= 0 or mod(_preco, 1000) <> 500 then
    raise exception 'O preço aprovado deve terminar em R$ 500,00';
  end if;
  select * into v from repasse_veiculos where id = _veiculo_id and ativo_no_estoque for update;
  if not found then raise exception 'Veículo não está no estoque REPASSE atual'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  v_tipo := case when v.preco_sugerido_atual = _preco then 'APROVADO' else 'ALTERADO E APROVADO' end;
  insert into repasse_precos_historico (veiculo_id, tipo_registro, preco_sugerido, preco_anterior, preco_aprovado, tipo_aprovacao, usuario_id, usuario_nome)
  values (v.id, 'aprovacao', v.preco_sugerido_atual, v.preco_aprovado_atual, _preco, v_tipo, auth.uid(), v_nome)
  returning id into v_id;
  update repasse_veiculos set preco_aprovado_atual = _preco, preco_aprovacao_id = v_id, situacao_preco = v_tipo,
    aprovado_por = auth.uid(), aprovado_por_nome = v_nome, aprovado_em = now(),
    situacao_anuncio = 'À ANUNCIAR', anunciado_por = null, anunciado_por_nome = null, anunciado_em = null,
    atualizado_em = now()
  where id = v.id;
  return v_id;
end $$;
revoke execute on function public.repasse_aprovar_preco(uuid, numeric) from public, anon;
grant execute on function public.repasse_aprovar_preco(uuid, numeric) to authenticated;

create or replace function public.repasse_marcar_anunciado(_veiculo_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v record; v_id uuid; v_nome text;
begin
  if public.repasse_nivel() < 2 then raise exception 'Sem permissão para marcar como anunciado'; end if;
  select * into v from repasse_veiculos where id = _veiculo_id and ativo_no_estoque for update;
  if not found then raise exception 'Veículo não está no estoque REPASSE atual'; end if;
  if v.situacao_anuncio <> 'À ANUNCIAR' then raise exception 'Veículo não está na fila À anunciar'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  insert into repasse_anuncios_historico (veiculo_id, preco_aprovado_id, preco_aprovado, usuario_id, usuario_nome)
  values (v.id, v.preco_aprovacao_id, v.preco_aprovado_atual, auth.uid(), v_nome) returning id into v_id;
  update repasse_veiculos set situacao_anuncio = 'ANUNCIADO', anunciado_por = auth.uid(), anunciado_por_nome = v_nome,
    anunciado_em = now(), atualizado_em = now() where id = v.id;
  return v_id;
end $$;
revoke execute on function public.repasse_marcar_anunciado(uuid) from public, anon;
grant execute on function public.repasse_marcar_anunciado(uuid) to authenticated;

create or replace function public.repasse_salvar_regra(_tipo text, _nome text, _configuracao jsonb, _ativar boolean)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_versao int; v_nome text;
begin
  if public.repasse_nivel() < 4 then raise exception 'Somente Administrador configura regras'; end if;
  if coalesce(trim(_nome),'') = '' then raise exception 'Informe o nome da regra'; end if;
  select coalesce(nullif(nome_fantasia,''), username) into v_nome from profiles where id = auth.uid();
  if _tipo = 'classificacao' then
    select coalesce(max(versao),0)+1 into v_versao from repasse_regras_classificacao;
    if _ativar then update repasse_regras_classificacao set ativo = false where ativo; end if;
    insert into repasse_regras_classificacao (nome, versao, configuracao, ativo, criado_por, criado_por_nome)
    values (trim(_nome), v_versao, _configuracao, _ativar, auth.uid(), v_nome) returning id into v_id;
  elsif _tipo = 'preco' then
    select coalesce(max(versao),0)+1 into v_versao from repasse_regras_preco;
    if _ativar then update repasse_regras_preco set ativo = false where ativo; end if;
    insert into repasse_regras_preco (nome, versao, configuracao, ativo, criado_por, criado_por_nome)
    values (trim(_nome), v_versao, _configuracao, _ativar, auth.uid(), v_nome) returning id into v_id;
  else raise exception 'Tipo de regra inválido'; end if;
  return v_id;
end $$;
revoke execute on function public.repasse_salvar_regra(text, text, jsonb, boolean) from public, anon;
grant execute on function public.repasse_salvar_regra(text, text, jsonb, boolean) to authenticated;

create or replace function public.repasse_definir_regra_ativa(_tipo text, _id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if public.repasse_nivel() < 4 then raise exception 'Somente Administrador configura regras'; end if;
  if _tipo = 'classificacao' then
    update repasse_regras_classificacao set ativo = (id = _id);
  elsif _tipo = 'preco' then
    update repasse_regras_preco set ativo = (id = _id);
  else raise exception 'Tipo inválido'; end if;
end $$;
revoke execute on function public.repasse_definir_regra_ativa(text, uuid) from public, anon;
grant execute on function public.repasse_definir_regra_ativa(text, uuid) to authenticated;

create or replace function public.repasse_listar_usuarios()
returns table (user_id uuid, nome text, perfil text)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.repasse_nivel() < 4 then raise exception 'Sem permissão'; end if;
  return query
  select p.id, coalesce(nullif(p.nome_fantasia,''), p.username), coalesce(rp.perfil, 'visualizador')
  from profiles p left join repasse_perfis rp on rp.user_id = p.id
  where p.modulos @> array['gestao-repasse'] and coalesce(p.ativo, true)
  order by 2;
end $$;
revoke execute on function public.repasse_listar_usuarios() from public, anon;
grant execute on function public.repasse_listar_usuarios() to authenticated;
