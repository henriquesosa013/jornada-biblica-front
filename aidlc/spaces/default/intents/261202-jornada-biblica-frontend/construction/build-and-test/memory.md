<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-20T17:32:03Z — as linhas da matriz agrupam o mesmo alvo das quatro partes; onde o significado muda de uma parte para outra, há linhas separadas.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-20T17:32:03Z — loop-back 1 para code-generation em u1-conta: contraste do menu (3,03:1) e do botão "Mostrar" (4,45:1) abaixo de 4,5:1; a aprovação desta etapa fica para a rodada seguinte.
- 2026-12-23T22:07:38Z — loop-back 2 para code-generation em u1-conta: mensagens de erro dos campos em 4,30:1, abaixo de 4,5:1; a rodada anterior só mediu telas sem erro preenchido, e desta vez 16 estados de erro e aviso foram medidos antes de voltar.
- 2026-12-23T22:26:52Z — depois do loop-back 2, contraste conferido em Chrome e Edge (16 de 16 estados); NFR8 e NFR8.1 seguem sem verificação e sem correção possível no código, então a decisão vai para a pessoa.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-20T17:32:03Z — roteiro em Chrome e Edge instalados, por script fora do repositório e sem dependência nova, em vez de acrescentar o Playwright ao projeto; achou um defeito que o jsdom não mostra.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-20T17:32:03Z — NFR8 e NFR8.1 só se verificam com o site publicado, e o plano não tem etapa de publicação.
