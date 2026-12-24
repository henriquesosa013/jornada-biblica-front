# Plano de Bolts — Front-end da Jornada Bíblica

Um **Bolt** é uma passagem de construção sobre uma parte do trabalho, que termina em algo que roda. Aqui há um Bolt por parte (`unit-of-work`). Um **walking skeleton** é a primeira fatia fina que roda de ponta a ponta, construída antes das funções completas para provar que as peças se conectam. Base: `unit-of-work`, `unit-of-work-dependency`, `stories`, `contract-summary`, `team-practices` e `delivery-planning-questions.md`.

## Sequência

| Ordem | Bolt | Parte | Histórias | Esqueleto |
|---|---|---|---|---|
| 1 | B1 | u1-conta | US1.1, US1.2, US1.3, US1.4 | sim |
| 2 | B2 | u2-biblia | US2.1, US2.2 | não |
| 3 | B3 | u3-quiz | US3.1, US3.2, US3.3, US3.4 | não |
| 4 | B4 | u4-extras | US4.1, US5.1 | não |

## Componentes (`components`) por Bolt

| Bolt | Componentes construídos |
|---|---|
| B1 | AppShell, AccountArea (sem o perfil), SessionStore, ApiClient, SharedUi |
| B2 | BibleArea (sem o versículo do dia) |
| B3 | QuizArea |
| B4 | versículo do dia (BibleArea) e perfil (AccountArea) |

Fora dos Bolts, na tarefa à parte da API: ApiAccessPolicy e ApiQuizService.

Os Bolts são construídos um de cada vez, na ordem acima (Q1 e `team-practices`). A ordem respeita o grafo de dependências: B2, B3 e B4 só dependem de B1.

## B1: u1-conta (walking skeleton)

- **Definição de pronto**:
  - Rodando no computador, a pessoa abre o site, cria conta, entra, vê a página inicial logada e sai.
  - Menu, páginas provisórias de Bíblia e Quiz (a do Quiz protegida por login) e bloco de carregando e erro funcionando.
  - Login expirado tratado, verificado com respostas simuladas da API.
  - Funciona contra a API local com o CORS liberado e contra a API publicada, com o site publicado.
  - Testes com cobertura de pelo menos 80% das linhas e verificação de estilo passando.
- **Hipótese de confiança**: o front-end e a API conversam de ponta a ponta, no navegador, nos dois ambientes.
- **Demonstração**: uma pessoa nova cria conta e entra, primeiro localmente e depois no endereço publicado.
- **Verificação real**: um comando de teste do projeto, escolhido quando houver ferramenta de front-end; será pedido no primeiro ponto de verificação (ver abaixo).
- **Pré-requisitos**: CORS na API, local e publicada (`external-dependency-map`); serviço de hospedagem do site escolhido em Infrastructure Design.

## B2: u2-biblia

- **Definição de pronto**: leitura de livros, capítulos e versículos sem login, em três colunas, na ordem tradicional dos livros, com estados de carregando, vazio e erro e capítulo anterior e próximo.
- **Hipótese de confiança**: o desenho de três colunas funciona com os dados reais da API.
- **Demonstração**: abrir Gênesis 1 sem conta e passar ao capítulo seguinte.

## B3: u3-quiz

- **Definição de pronto**: uma rodada completa, com uma pergunta por vez, resultado na hora com a alternativa certa, resultado da rodada com pontuação, falha de envio e pergunta já respondida tratadas.
- **Hipótese de confiança**: as mudanças da API no quiz e a tela se encaixam, e a pontuação soma corretamente.
- **Demonstração**: jogar uma rodada e ver a pontuação subir em "Perfil" ou no resultado.
- **Pré-requisitos**: as mudanças do quiz na API (ver `external-dependency-map`).

## B4: u4-extras (Could Have)

- **Definição de pronto**: cartão do versículo na página inicial e tela Perfil com item no menu.
- **Hipótese de confiança**: acréscimos não quebram o que já existe.
- **Demonstração**: ver o versículo na página inicial e abrir o Perfil.
- **Observação**: pode ser cortado sem afetar o objetivo do projeto.

## Como a construção roda

- Cada parte passa pelas etapas de desenho e construção antes da seguinte, com um ponto de verificação ao fim.
- O walking skeleton exige a sua aprovação depois de verificado. Depois dele, você escolhe entre continuar automaticamente ou revisar cada ponto.
- Um comando de teste real ainda não existe, porque a ferramenta de front-end não foi escolhida. A seleção fica adiada: o primeiro ponto de verificação vai pedir a sua aprovação do comando.
