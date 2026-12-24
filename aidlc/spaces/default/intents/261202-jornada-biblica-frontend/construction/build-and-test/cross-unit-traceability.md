# Rastreabilidade entre as Partes

Base: a conferência automática de rastreabilidade, os `code-summary.md`, `unit-test-instructions.md` e `code-generation-plan.md` das quatro partes.

**Veredito: falhou.** Todos os critérios de aceitação e requisitos funcionais estão cobertos. A conferência aponta 3 itens sem cobertura: NFR6, NFR7 e NFR8.

## Itens sem cobertura

| Item | Motivo | Situação real | Saída |
|---|---|---|---|
| NFR6 (configuração) | nenhuma parte o listou na rastreabilidade do código | atendido: `src/shared/config.js`, `build/publish-guard.js`, `.env.example` | evidência na matriz |
| NFR7 (testes e estilo) | idem | atendido: `vite.config.js` (piso), `package.json` (`verify`), `.githooks/pre-push` | evidência na matriz |
| NFR8 (publicação automática) | idem | não verificado: `vercel.json` existe, mas o site ainda não foi publicado | pendente |

## Critérios de aceitação

| Critérios | Parte | Arquivo | Situação |
|---|---|---|---|
| AC1.1.1, AC1.1.3 | u1-conta | `src/account/CriarConta.jsx` | coberto |
| AC1.1.2 | u1-conta | `src/account/validation.js` | coberto |
| AC1.1.4, AC1.3.4 | u1-conta | `src/shared/apiClient.js` | coberto |
| AC1.1.5 | u1-conta | N/A: CORS é tarefa da API | falta conferir com a API real |
| AC1.2.1, AC1.2.2 | u1-conta | `src/account/Entrar.jsx` | coberto |
| AC1.2.3, AC1.2.5 | u1-conta | `src/shared/sessionStore.js` | coberto |
| AC1.2.4 | u1-conta | `src/app/ProtectedRoute.jsx` | coberto |
| AC1.3.1 | u1-conta | `src/app/AppShell.jsx` | coberto |
| AC1.3.2 | u1-conta | `src/app/returnTo.js` | coberto |
| AC1.3.3 | u1-conta | `src/quiz/QuizArea.jsx` | coberto |
| AC1.4.1, AC1.4.2 | u1-conta | `src/app/Home.jsx` | coberto |
| AC1.4.3 | u1-conta | `src/app/NavBar.jsx` | coberto |
| AC1.4.4 | u1-conta | `src/shared/ui/CampoDeFormulario.jsx` | coberto |
| AC2.1.1 | u2-biblia | `src/bible/BibleArea.test.jsx` | coberto |
| AC2.1.2, AC2.1.3 | u2-biblia | `src/bible/bibleApi.js` | coberto |
| AC2.1.4 | u2-biblia | `src/bible/Colunas.test.jsx` | coberto |
| AC2.2.1 | u2-biblia | `src/bible/NavegacaoCapitulo.jsx` | coberto |
| AC2.2.2, AC2.2.3 | u2-biblia | `src/bible/NavegacaoCapitulo.test.jsx` | coberto |
| AC3.1.1, AC3.2.3, AC3.3.2 | u3-quiz | `src/quiz/quiz.integration.test.jsx` | coberto |
| AC3.1.2, AC3.1.3 | u3-quiz | `src/quiz/PerguntaAtual.jsx` | coberto |
| AC3.1.4 | u3-quiz | `src/quiz/QuizArea.jsx` | coberto |
| AC3.1.5, AC3.1.6 | u3-quiz | `src/quiz/CaixaDeResultado.jsx` | coberto |
| AC3.2.1 | u3-quiz | `src/quiz/ResultadoDaRodada.jsx` | coberto |
| AC3.2.2 | u3-quiz | `src/quiz/ResultadoDaRodada.test.jsx` | coberto |
| AC3.3.1 | u3-quiz | N/A: quem escolhe perguntas novas é a API | falta conferir com a API real |
| AC3.3.3, AC3.4.1, AC3.4.2 | u3-quiz | `src/quiz/QuizArea.test.jsx` | coberto |
| AC4.1.1 | u4-extras | `src/bible/VersiculoDoDia.test.jsx` | coberto |
| AC4.1.2, AC5.1.2 | u4-extras | `src/app/extras.integration.test.jsx` | coberto |
| AC5.1.1 | u4-extras | `src/account/Perfil.test.jsx` | coberto |

## Requisitos

| Requisitos | Critérios que os cobrem | Situação |
|---|---|---|
| FR1.1, FR1.2 | AC1.4.1 a AC1.4.4 | coberto |
| FR2.1 a FR2.3, FR7.1 | AC1.1.1 a AC1.1.5 | coberto; AC1.1.5 depende da API |
| FR2.4 a FR2.6 | AC1.2.1 a AC1.2.5 | coberto |
| FR2.7 | AC1.3.1 a AC1.3.4 | coberto |
| FR2.8, FR4.1 a FR4.3, FR7.2 | AC3.1.1 a AC3.1.6 | coberto |
| FR3.1 a FR3.3, FR3.5 | AC2.1.1 a AC2.1.4 | coberto |
| FR3.4 | AC2.2.1 a AC2.2.3 | coberto |
| FR4.4, FR4.6 | AC3.2.1 a AC3.2.3 | coberto |
| FR4.5, FR7.3 | AC3.3.1 a AC3.3.3 | coberto; AC3.3.1 depende da API |
| FR4.7 | AC3.4.1, AC3.4.2 | coberto |
| FR5.1 | AC4.1.1, AC4.1.2 | coberto |
| FR6.1 | AC5.1.1, AC5.1.2 | coberto |
| NFR1 a NFR5 | requisitos detalhados das quatro partes | construídos; NFR2.1 só em parte verificado (`test-results.md`) |
| NFR6, NFR7, NFR8 | nenhuma linha na rastreabilidade do código | **sem cobertura** na conferência; ver a primeira tabela |

Nenhum critério foi passado de uma parte a outra sem ser construído.
