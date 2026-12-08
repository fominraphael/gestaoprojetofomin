# Liberar o módulo Gestão de Estoque REPASSE na gestão de usuários

## Problema
A tela de administração de usuários tem listas de módulos fixas que não incluem o REPASSE. Por isso o módulo não aparece para ser liberado.

## O que muda
Adicionar "Gestão de Estoque REPASSE" em todos os pontos dessa tela:
- Criação de usuário (lista de módulos).
- Edição de usuário (lista de módulos).
- Filtro/coluna de módulos da listagem.
- Importação de usuários por planilha (aceitar "repasse" como nome do módulo).

O perfil dentro do REPASSE (Consulta/Gestor/Administrador) continua sendo definido em Configurações do REPASSE.

## Detalhes técnicos
Em `src/routes/_authenticated.admin.usuarios.tsx`: incluir `gestao-repasse` em `MODULE_IDS` (~l.825), no mapa de apelidos (~l.860, ex. "repasse", "gestão repasse") e nas três listas de opções (~l.1428, 1738, 2217). O id `gestao-repasse` já é o usado pelo guard da rota e pela RLS (`has_modulo`).
