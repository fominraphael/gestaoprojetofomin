DROP FUNCTION IF EXISTS public.repasse_gravar_estrategia(jsonb);
CREATE OR REPLACE FUNCTION public.repasse_gravar_estrategia(_itens jsonb, _limpar boolean DEFAULT false)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare it jsonb; v record; n int := 0; v_preco numeric; v_classe text;
begin
  if public.repasse_nivel() < 3 then raise exception 'Sem permissão para recalcular a estratégia'; end if;
  if _limpar then delete from repasse_inconsistencias where origem = 'estrategia'; end if;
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
      insert into repasse_inconsistencias (origem, tipo, placa, detalhe)
      values ('estrategia', coalesce(nullif(it->>'tipo_falha',''), 'falha_calculo'), v.placa, it->>'falha');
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
end $function$;
REVOKE EXECUTE ON FUNCTION public.repasse_gravar_estrategia(jsonb, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.repasse_gravar_estrategia(jsonb, boolean) TO authenticated;