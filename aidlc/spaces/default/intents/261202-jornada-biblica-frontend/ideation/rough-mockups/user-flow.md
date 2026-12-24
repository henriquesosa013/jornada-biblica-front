# Fluxo do Usuário — Front-end da Jornada Bíblica

Base: `intent-statement`, `scope-document`, `intent-backlog` e as respostas em `rough-mockups-questions.md`. Os códigos T1 a T9 são as telas de `wireframes.md`.

## Visão geral do fluxo principal

```
+-----------------+      +--------------+      +-----------+
| T1 Apresentação | ---> | T2 Criar     | ---> | T3 Entrar |
|                 |      | conta        |      |           |
+-----------------+      +--------------+      +-----------+
        |                                            |
        |   (já tem conta)                           v
        +-------------------------------------> +------------+
                                                | T4 Área    |
                                                | logada     |
                                                +------------+
                                                  |        |
                                      +-----------+        +----------+
                                      v                               v
                              +----------------+             +----------------+
                              | T5 Ler a       |             | T6 Quiz:       |
                              | Bíblia         |             | pergunta       |
                              +----------------+             +----------------+
                                                                      |
                                                                      v
                                                             +----------------+
                                                             | T7 Resultado   |
                                                             | da rodada      |
                                                             +----------------+
```

Descrição em texto: a pessoa chega à apresentação (T1), cria conta (T2) ou entra (T3), cai na área logada (T4) e escolhe ler a Bíblia (T5) ou jogar o quiz (T6, depois T7). O versículo do dia (T8) e o perfil (T9) entram depois do núcleo.

## Fluxo 1: Primeiro acesso e entrada

- Persona: jogador final, o único público da primeira versão (`scope-document`).
- Gatilho: abre o front-end pela primeira vez (Q4).
- Passos:
  1. T1 Apresentação, a pessoa clica em "Começar agora" ou "Criar conta", e o sistema mostra T2.
  2. T2 Criar conta, a pessoa preenche os campos e envia, e o sistema cria a conta e leva a pessoa a T3 ou direto a T4.
  3. T3 Entrar, a pessoa informa e-mail e senha, e o sistema abre a área logada (T4).
- Resultado de sucesso: a pessoa vê "Olá, [nome]" na área logada.
- Caminhos de erro:
  - Dados inválidos no cadastro: a tela aponta o campo e a correção, e mantém o que a pessoa digitou.
  - E-mail ou senha incorretos: mensagem clara, sem apagar o e-mail.
  - API lenta ou indisponível: mensagem em linguagem simples com opção de tentar de novo.

## Fluxo 2: Ler a Bíblia (BL-2)

- Persona: jogador final.
- Gatilho: na área logada, escolhe "Ler a Bíblia".
- Passos:
  1. T4 Área logada, a pessoa escolhe a Bíblia, e o sistema mostra T5 com a lista de livros.
  2. T5, a pessoa escolhe um livro, e o sistema mostra os capítulos.
  3. T5, a pessoa escolhe um capítulo, e o sistema mostra os versículos.
- Resultado de sucesso: a pessoa lê os versículos do capítulo e pode ir para o capítulo anterior ou o próximo.
- Caminhos de erro:
  - Falha de conexão ao carregar: mensagem com opção de tentar de novo na coluna afetada.
  - Capítulo sem versículos: mensagem clara.
- Hipótese: se a leitura exige estar logado depende da API e não foi confirmado; o fluxo parte de a pessoa já estar logada.

## Fluxo 3: Jogar uma rodada do quiz (BL-3)

- Persona: jogador final.
- Gatilho: na área logada, escolhe "Jogar o quiz".
- Passos:
  1. T4, a pessoa escolhe o quiz, e o sistema mostra a primeira pergunta (T6).
  2. T6, a pessoa escolhe uma resposta e clica em "Responder", e o sistema mostra se acertou ou errou na hora (Q1).
  3. T6, a pessoa clica em "Próxima pergunta", e o sistema mostra a pergunta seguinte, repetindo até o fim da rodada.
  4. T7, o sistema mostra o resultado e a pontuação.
- Resultado de sucesso: a pessoa vê quantas acertou e a pontuação, e pode jogar de novo.
- Caminhos de erro:
  - Sem perguntas disponíveis: mensagem clara e volta à área logada.
  - Falha ao enviar a resposta: mensagem com opção de tentar de novo, mantendo a resposta escolhida.
  - Pessoa sai no meio da rodada: o que acontece com a rodada incompleta não foi definido; fica como ponto em aberto.

## Fluxos depois do núcleo

- Versículo do dia (BL-4, T8): a pessoa abre a tela e lê o versículo. Sem passos adicionais.
- Perfil (BL-5, T9): a pessoa abre a tela e vê o próprio nome e e-mail.

## Esboço da organização de informação

- Pública: apresentação (T1), criar conta (T2), entrar (T3).
- Logada: área logada (T4), Bíblia (T5), Quiz (T6 e T7) e, depois do núcleo, versículo do dia (T8) e Perfil (T9).
- Navegação da área logada: duas opções a comparar, menu sempre visível (T4a) ou cartões grandes (T4b), conforme Q5.
- Toda tela da área logada fica a no máximo dois cliques da área logada.

## Assumptions & Open Questions

- Se a leitura da Bíblia exige login depende da API.
- O que acontece com uma rodada de quiz interrompida não foi definido.
- A escolha entre as duas opções de navegação (T4a e T4b) fica para você decidir ao revisar.
