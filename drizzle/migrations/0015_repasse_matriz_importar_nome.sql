create or replace function public.repasse_matriz_importar(_tipo text, _arquivo text, _linhas jsonb, _erros jsonb, _colunas text[])
returns uuid language plpgsql security definer set search_path = public as $$
declare _id uuid; _nome text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para importar'; end if;
  if _tipo not in ('vendas_lances','historico_aa','historico_fipe') then raise exception 'Base inválida'; end if;
  if jsonb_typeof(_linhas) <> 'array' or jsonb_array_length(_linhas) = 0 then raise exception 'Nenhum registro válido'; end if;
  select coalesce(nome_fantasia, username) into _nome from public.profiles where id = auth.uid();
  insert into public.repasse_matriz_importacoes (tipo, nome_arquivo, usuario_id, usuario_nome, registros, erros, colunas)
  values (_tipo, _arquivo, auth.uid(), _nome, jsonb_array_length(_linhas), coalesce(_erros, '[]'::jsonb), coalesce(_colunas, '{}'))
  returning id into _id;
  delete from public.repasse_matriz_bases where tipo = _tipo;
  insert into public.repasse_matriz_bases (tipo, dados, importacao_id)
  select _tipo, e, _id from jsonb_array_elements(_linhas) e;
  return _id;
end $$;