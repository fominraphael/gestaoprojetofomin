CREATE OR REPLACE FUNCTION public.repasse_aprovar_preco(_veiculo_id uuid, _preco numeric)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
    situacao_anuncio = case when v.status_atual = 'PENDENTE ANÚNCIO' then 'À ANUNCIAR' else v.situacao_anuncio end,
    anunciado_por = case when v.status_atual = 'PENDENTE ANÚNCIO' then null else v.anunciado_por end,
    anunciado_por_nome = case when v.status_atual = 'PENDENTE ANÚNCIO' then null else v.anunciado_por_nome end,
    anunciado_em = case when v.status_atual = 'PENDENTE ANÚNCIO' then null else v.anunciado_em end,
    atualizado_em = now()
  where id = v.id;
  return v_id;
end $function$;