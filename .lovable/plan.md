# Corrigir erro "UPDATE requires a WHERE clause" na importação do REPASSE

## Causa
O banco bloqueia comandos de atualização sem filtro. A rotina de importação das bases do REPASSE tem um comando assim: ela marca quais placas são válidas na tabela temporária sem filtro. Por isso toda importação falha antes de gravar qualquer dado, e a última versão válida continua na tela.

O mesmo problema aparece em "Definir regra ativa", na tela de configurações do REPASSE. Essa ação atualiza todas as regras de uma vez.

## Correção
Uma migration recria duas funções. A lógica continua a mesma, mas cada atualização passa a ter um filtro explícito:
- `repasse_importar`: `update _rp set valida = ... where true`
- `repasse_definir_regra_ativa`: `update ... set ativo = (id = _id) where true` nas duas tabelas de regras

Não há mudança nas telas nem nos dados que já estão salvos.

## Verificação
Depois de aplicar, vou importar uma base de teste com uma conta temporária com acesso ao módulo e confirmar que ela fica registrada como processada.
