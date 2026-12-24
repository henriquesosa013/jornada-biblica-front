# Contract Design — Perguntas

Contexto: o contrato principal é entre o front-end e a sua API (`unit-of-work`, `components`, `requirements`). As partes `u2-biblia`, `u3-quiz` e `u4-extras` usam a base criada em `u1-conta` (`unit-of-work-dependency`). Limites de tempo e tratamento de erros já estão decididos.

## Q1. [Técnico] Outro programa, além deste front-end, já usa a sua API?

Isso decide o quanto a API pode mudar.

- A. Não; só este front-end (e testes pelo Swagger)
- B. Sim; há outro programa, então as mudanças só podem acrescentar coisas
- C. Ainda não sei
- X. Other (please specify)

[Answer]: A

## Q2. [Técnico] Aproveitar a tarefa da API para ela responder 401 quando o login expira?

Hoje ela responde 400, o mesmo código de outros erros, e o front-end precisa ler o texto da mensagem para diferenciar.

- A. Sim, corrigir para 401
- B. Não; o front-end continua lendo a mensagem
- X. Other (please specify)

[Answer]: A

## Q3. [Técnico] Aproveitar para o cadastro parar de devolver a senha na resposta?

Pelo código da API, o cadastro responde repetindo o que foi enviado, inclusive a senha. Além disso, se algo falhar no cadastro, a API não responde nada.

- A. Sim, corrigir as duas coisas
- B. Não mexer no cadastro
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
