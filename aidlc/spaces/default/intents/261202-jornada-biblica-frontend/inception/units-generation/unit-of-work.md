# Partes de Trabalho (Units) — Front-end da Jornada Bíblica

Base: `components`, `decisions`, `requirements`, `stories`, `mockups`, `interaction-spec` e `units-generation-questions.md`. Todas as partes formam uma única aplicação web, publicada junta.

## Tabela das partes

| Unit ID | Directory | Tipo | Publicação | Tamanho | Histórias |
|---|---|---|---|---|---|
| U1 | u1-conta | ui | compartilhada (base da aplicação) | L | US1.1, US1.2, US1.3, US1.4 |
| U2 | u2-biblia | ui | embutida na aplicação | M | US2.1, US2.2 |
| U3 | u3-quiz | ui | embutida na aplicação | M | US3.1, US3.2, US3.3, US3.4 |
| U4 | u4-extras | ui | embutida na aplicação | S | US4.1, US5.1 |

## U1. u1-conta

- **Descrição**: fatia inicial que roda de ponta a ponta: abrir o site, criar conta, entrar, sair, contra a API local e a publicada.
- **Componentes**: AppShell, AccountArea (sem o perfil), SessionStore, ApiClient, SharedUi.
- **Responsabilidades (o que constrói)**:
  - Projeto do front-end, configuração do endereço da API, testes e verificação de estilo.
  - Barra de navegação, página inicial (T1), rotas e guarda das telas protegidas, link "Pular para o conteúdo".
  - Telas Criar conta (T2) e Entrar (T3), ação "Sair", aviso de login expirado.
  - Bloco comum de carregando, demora, erro e vazio.
  - Tema (cores) sobre o Bootstrap.
  - Telas provisórias "em construção" para Bíblia e Quiz, a do Quiz já protegida por login.
- **Notas e restrições**: precisa do CORS na API (tarefa à parte). O ApiClient controla os limites de 5 s e 60 s e cancela a chamada; o SharedUi só mostra o estado. O fim de sessão informa o motivo (saída ou recusa do token); o AppShell guarda a tela de origem.

## U2. u2-biblia

- **Descrição**: leitura da Bíblia sem login.
- **Componentes**: BibleArea (sem o versículo do dia).
- **Responsabilidades**: tela Bíblia (T5) com as três colunas, estados por coluna, botões de capítulo anterior e próximo, ordem tradicional dos livros.
- **Notas**: substitui a tela provisória da Bíblia. Usa as rotas de leitura já existentes.

## U3. u3-quiz

- **Descrição**: jogar uma rodada e ver o resultado.
- **Componentes**: QuizArea.
- **Responsabilidades**: telas Quiz (T6) e Resultado da rodada (T7), envio único da resposta, falha no envio mantendo a escolha, pergunta já respondida, fim das perguntas.
- **Notas**: substitui a tela provisória do Quiz. Para o teste de ponta a ponta precisa das mudanças da API: devolver a alternativa certa e sortear só perguntas não respondidas (tarefa à parte). Os testes próprios usam respostas simuladas da API.

## U4. u4-extras

- **Descrição**: os itens desejáveis.
- **Componentes**: parte de BibleArea (versículo do dia) e de AccountArea (perfil).
- **Responsabilidades**: cartão "Um versículo para você" na página inicial, tela Perfil (T9) e o item "Perfil" no menu.
- **Notas**: prioridade Could Have; pode ficar de fora sem afetar as demais.

## Tarefa fora deste plano: mudanças na API

Feita em conjunto, no repositório `jornada-biblica-api`, fora das partes acima.

| Mudança | Requisito | Necessária antes de |
|---|---|---|
| Liberar o navegador (CORS) para as origens local e publicada, e publicar a API | FR7.1 | testar U1 de ponta a ponta |
| Devolver a alternativa certa depois de responder | FR7.2 | testar U3 de ponta a ponta |
| Sortear só perguntas não respondidas | FR7.3 | testar U3 de ponta a ponta |
