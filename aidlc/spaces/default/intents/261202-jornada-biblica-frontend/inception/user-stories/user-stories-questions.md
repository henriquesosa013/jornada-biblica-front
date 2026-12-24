# User Stories — Plano e Perguntas

## Plano das histórias

- Histórias no formato "Como [pessoa], quero [ação], para [benefício]", com critérios de aceite no formato Dado/Quando/Então.
- Cada história pequena, testável e entregável sozinha (critérios INVEST).
- Prioridade MoSCoW herdada de `requirements`.
- A primeira história é a fatia inicial combinada em `team-practices`: criar conta e entrar.

As perguntas abaixo fecham pontos que ficaram em aberto na revisão dos requisitos e definem quem são as pessoas das histórias.

## Q1. [Produto] Quem são as pessoas das histórias?

- A. Duas: o visitante, que lê a Bíblia sem conta, e o jogador, que entra e joga o quiz
- B. Uma só: o jogador
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q2. [Produto] Qual tela abre depois do login?

- A. Uma tela "Olá, [nome]" com atalhos para Bíblia e Quiz
- B. Direto no quiz
- C. A página inicial de apresentação
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q3. [Produto] Se o login expirar no meio do quiz, o que a pessoa vê depois de entrar de novo?

- A. Uma rodada nova (as respostas já enviadas continuam valendo)
- B. A mesma pergunta, com a alternativa que tinha escolhido
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q4. [Gestão] Quem faz as três mudanças na API (CORS, mostrar a resposta certa e não repetir perguntas)?

Sem o CORS, nem a primeira fatia (criar conta e entrar) funciona no navegador.

- A. Você me ajuda a fazê-las, em uma cópia local do repositório da API
- B. Eu faço sozinho, no repositório da API, antes das partes que dependem delas
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
