# Levar a classificação da Matriz para o Estoque REPASSE

## O que foi encontrado
- As 3 bases da Matriz estão importadas (182 Vendas e Lances, 1.010 Vendidos Base, 1.779 % FIPE) e a configuração da Matriz existe.
- Os 384 veículos ativos do Estoque REPASSE estão todos sem classificação.
- Motivo: o Estoque REPASSE grava a classe a partir das "Regras de classificação" antigas da tela Configurações, e nenhuma regra está ativa. A Matriz calcula a classe só para exibir na própria aba, sem gravar no estoque. São dois caminhos separados.

## O que será feito
1. A classificação do Estoque REPASSE passa a vir da Matriz (mesmas bases, mesmos indicadores, mesma pontuação e limites "faixa de baixo").
2. A classe e a pontuação são gravadas no estoque, com histórico, em três momentos:
   - ao importar qualquer base da Matriz;
   - ao salvar/aplicar regras da Matriz;
   - ao importar o estoque ou clicar em "Recalcular".
3. Veículos sem dados suficientes ficam como "Pendente de dados" (sem classe inventada), igual à Matriz.
4. O preço sugerido do estoque e o fluxo de aprovação não mudam; apenas a classe/pontuação. O preço inicial de leilão continua só na Régua.
5. Executar uma vez agora para preencher os 384 veículos e conferir que a classe no estoque bate com a da aba Matriz.

## Detalhes técnicos
- Em `repasse-dados.ts`, `recalcularEstrategia` usa `calcularMatriz` (bases + config de `repasse-matriz-dados.ts`) para classe/pontuação/memória, mantendo `calcularPreco` para o preço; grava via `repasse_gravar_estrategia`.
- Disparar recálculo após `repasse_matriz_importar` e após salvar config da Matriz.
- A regra antiga de classificação em Configurações deixa de ser usada para classe (sinalizar na tela).
- Teste: um veículo calculado pela Matriz gera a mesma classe gravada no estoque.
- Registrar a decisão em `AGENTS.md`.
