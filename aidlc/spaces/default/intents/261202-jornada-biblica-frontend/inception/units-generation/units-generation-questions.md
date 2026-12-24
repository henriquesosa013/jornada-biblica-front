# Units Generation — Perguntas

Contexto: o desenho (`components`, `decisions`) organiza o front-end por área, publicado como uma única aplicação. A primeira parte precisa ser uma fatia que roda de ponta a ponta (criar conta e entrar), como em `team-practices`. As `stories` somam 12 histórias.

## Q1. [Técnico] Em quantas partes dividir a construção?

Cada parte é desenhada, construída e testada antes da seguinte. Mais partes dão entregas visíveis mais cedo e mais pontos de revisão.

- A. Quatro partes: (1) base, criar conta e entrar; (2) leitura da Bíblia; (3) quiz; (4) versículo do dia e perfil. Recomendado
- B. Três partes: (1) base, criar conta e entrar; (2) Bíblia, versículo do dia e perfil; (3) quiz
- C. Duas partes: (1) base, criar conta e entrar; (2) todo o resto
- X. Other (please specify)

[Answer]: A

## Q2. [Técnico] Como entram as mudanças no código da API?

Este plano só escreve código nesta pasta; o repositório da API fica fora dele. Sem a liberação do navegador (CORS) na API, a primeira parte não funciona.

- A. Fazemos juntos, como tarefa à parte no repositório da API: o CORS antes de testar a primeira parte, e as duas mudanças do quiz antes da parte do quiz
- B. Eu faço sozinho no repositório da API, seguindo instruções suas
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
