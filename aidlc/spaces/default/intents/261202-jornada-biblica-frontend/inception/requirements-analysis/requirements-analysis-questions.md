# Requirements Analysis — Perguntas

Contexto: o `scope-document` define o núcleo da primeira versão (criar conta e entrar, ler a Bíblia, jogar o quiz e ver a pontuação), e `team-practices` define como trabalhamos. Para escrever requisitos que batam com o que a API realmente faz, o código e a documentação Swagger da sua API foram lidos. O que eles mostram e que muda os requisitos:

- A API devolve 3 perguntas sorteadas por rodada e aceita uma única resposta por pergunta e por pessoa; sorteia sem excluir as que a pessoa já respondeu.
- A resposta do quiz diz só se acertou ou errou; a API não devolve qual era a resposta certa.
- O login devolve um token que expira; a pontuação soma 1 ponto por acerto e fica na conta da pessoa.
- As rotas de leitura da Bíblia não aparecem como protegidas por login na documentação.

Perguntas já respondidas antes não se repetem.

## Q1. [Produto] O que fazer quando a pessoa receber uma pergunta que já respondeu?

A API só aceita uma resposta por pergunta e, hoje, pode sortear perguntas já respondidas, e nesse caso recusa a resposta. Você disse que a API pode ser alterada livremente se o front-end precisar.

- A. O front-end avisa que a pergunta já foi respondida e passa para a próxima, sem mudar a API
- B. Alterar a API para sortear só perguntas que a pessoa ainda não respondeu
- C. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q2. [Produto] Depois de errar, o front-end deve mostrar qual era a resposta certa?

Nos rascunhos de tela, o resultado "Errado" aparecia com a resposta certa. Hoje a API não devolve a resposta certa.

- A. Só dizer se acertou ou errou, sem mostrar a resposta certa
- B. Mostrar a resposta certa depois de responder (isso exige alterar a API)
- C. Ainda não definido
- X. Other (please specify)

[Answer]: B

## Q3. [Produto] O que acontece quando o login expira no meio do uso?

- A. Pedir um novo login e voltar à tela em que a pessoa estava
- B. Pedir um novo login e voltar à tela inicial da área logada
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q4. [Produto] A leitura da Bíblia pode ser aberta a quem não tem conta?

A documentação da API não marca as rotas de leitura como protegidas por login.

- A. Sim, qualquer pessoa pode ler sem entrar
- B. Não, só quem entrou pode ler
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q5. [Design] Qual das duas navegações da área logada você escolhe?

Os rascunhos mostraram duas opções: T4a, um menu sempre visível com as áreas, e T4b, uma tela inicial com cartões grandes para cada área.

- A. Menu sempre visível (T4a)
- B. Cartões grandes (T4b)
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q6. [Qualidade] Quanto tempo a pessoa pode esperar na primeira chamada à API publicada?

A API publicada pode demorar a responder quando está parada há um tempo. Isso é uma hipótese ainda não verificada.

- A. Até 5 segundos, com mensagem de carregando
- B. Até 30 segundos, com uma mensagem explicando que a conexão está demorando
- C. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q7. [Qualidade] Em quais navegadores o front-end precisa funcionar?

- A. Versões recentes de Chrome, Edge e Firefox
- B. Só em uma versão recente do Chrome
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q8. [Produto] A API deve deixar de sortear perguntas já respondidas?

Follow-up: sobre perguntas repetidas você respondeu "Ainda não definido" (Q1). Como a API vai mudar de qualquer forma para mostrar a resposta certa (Q2), esta é a hora de decidir.

- A. Sim, a API passa a sortear só perguntas ainda não respondidas
- B. Não, o front-end avisa que já foi respondida e passa para a próxima
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
