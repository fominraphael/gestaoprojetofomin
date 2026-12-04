create table public.repasse_matriz_importacoes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('vendas_lances','historico_aa','historico_fipe')),
  nome_arquivo text,
  usuario_id uuid,
  usuario_nome text,
  importado_em timestamptz not null default now(),
  registros integer not null default 0,
  erros jsonb not null default '[]'::jsonb,
  colunas text[] not null default '{}'
);
create index repasse_matriz_imp_tipo_idx on public.repasse_matriz_importacoes (tipo, importado_em desc);
grant select on public.repasse_matriz_importacoes to authenticated;
grant all on public.repasse_matriz_importacoes to service_role;
alter table public.repasse_matriz_importacoes enable row level security;
create policy "Matriz importacoes leitura" on public.repasse_matriz_importacoes for select to authenticated using (public.repasse_nivel() >= 1);

create table public.repasse_matriz_bases (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('vendas_lances','historico_aa','historico_fipe')),
  dados jsonb not null,
  importacao_id uuid references public.repasse_matriz_importacoes(id) on delete cascade
);
create index repasse_matriz_bases_tipo_idx on public.repasse_matriz_bases (tipo);
create index repasse_matriz_bases_imp_idx on public.repasse_matriz_bases (importacao_id);
grant select on public.repasse_matriz_bases to authenticated;
grant all on public.repasse_matriz_bases to service_role;
alter table public.repasse_matriz_bases enable row level security;
create policy "Matriz bases leitura" on public.repasse_matriz_bases for select to authenticated using (public.repasse_nivel() >= 1);

create table public.repasse_matriz_config (
  id integer primary key default 1 check (id = 1),
  configuracao jsonb not null,
  atualizado_por uuid,
  atualizado_em timestamptz not null default now()
);
grant select, insert, update on public.repasse_matriz_config to authenticated;
grant all on public.repasse_matriz_config to service_role;
alter table public.repasse_matriz_config enable row level security;
create policy "Matriz config leitura" on public.repasse_matriz_config for select to authenticated using (public.repasse_nivel() >= 1);
create policy "Matriz config inserir" on public.repasse_matriz_config for insert to authenticated with check (public.repasse_nivel() >= 3);
create policy "Matriz config editar" on public.repasse_matriz_config for update to authenticated using (public.repasse_nivel() >= 3) with check (public.repasse_nivel() >= 3);

create table public.repasse_matriz_regua (
  id uuid primary key default gen_random_uuid(),
  classe text not null check (classe in ('A','B','C','D')),
  faixa text not null check (faixa in ('0-5','6-10','11-15','16-20','21+')),
  perc_custo numeric,
  teto_fipe numeric,
  reducao numeric,
  acoes text[] not null default '{}',
  atualizado_por uuid,
  atualizado_em timestamptz not null default now(),
  unique (classe, faixa),
  check (acoes <@ array['revisao_fotos_laudo','revisao_finalidade','fomento_lojistas','pacote_carros_novos']::text[])
);
grant select, insert, update on public.repasse_matriz_regua to authenticated;
grant all on public.repasse_matriz_regua to service_role;
alter table public.repasse_matriz_regua enable row level security;
create policy "Matriz regua leitura" on public.repasse_matriz_regua for select to authenticated using (public.repasse_nivel() >= 1);
create policy "Matriz regua inserir" on public.repasse_matriz_regua for insert to authenticated with check (public.repasse_nivel() >= 3);
create policy "Matriz regua editar" on public.repasse_matriz_regua for update to authenticated using (public.repasse_nivel() >= 3) with check (public.repasse_nivel() >= 3);

insert into public.repasse_matriz_regua (classe, faixa)
select c, f from unnest(array['A','B','C','D']) c cross join unnest(array['0-5','6-10','11-15','16-20','21+']) f;

-- Substitui somente a base indicada, em uma transação.
create or replace function public.repasse_matriz_importar(_tipo text, _arquivo text, _linhas jsonb, _erros jsonb, _colunas text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid; _nome text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para importar'; end if;
  if _tipo not in ('vendas_lances','historico_aa','historico_fipe') then raise exception 'Base inválida'; end if;
  if jsonb_typeof(_linhas) <> 'array' or jsonb_array_length(_linhas) = 0 then raise exception 'Nenhum registro válido'; end if;
  select coalesce(nome, email) into _nome from public.profiles where id = auth.uid();
  insert into public.repasse_matriz_importacoes (tipo, nome_arquivo, usuario_id, usuario_nome, registros, erros, colunas)
  values (_tipo, _arquivo, auth.uid(), _nome, jsonb_array_length(_linhas), coalesce(_erros, '[]'::jsonb), coalesce(_colunas, '{}'))
  returning id into _id;
  delete from public.repasse_matriz_bases where tipo = _tipo;
  insert into public.repasse_matriz_bases (tipo, dados, importacao_id)
  select _tipo, e, _id from jsonb_array_elements(_linhas) e;
  return _id;
end $$;
revoke execute on function public.repasse_matriz_importar(text, text, jsonb, jsonb, text[]) from public, anon;
grant execute on function public.repasse_matriz_importar(text, text, jsonb, jsonb, text[]) to authenticated, service_role;