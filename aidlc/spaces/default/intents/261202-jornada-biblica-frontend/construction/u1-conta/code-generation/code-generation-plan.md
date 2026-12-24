# Plano de Geração de Código — u1-conta

## Summary

- Builds: a fatia inicial do site (React + Vite, JavaScript): abrir o site, criar conta, entrar, sair, menu, telas provisórias de Bíblia e Quiz, mais a base compartilhada (ApiClient, SessionStore, blocos de tela) e o comando único `verify`.
- Touches: a raiz do projeto (`package.json`, `vite.config.js`, `index.html`, `vercel.json`, `.githooks/`, `.env.example`), `src/app`, `src/account`, `src/shared`, `src/bible`, `src/quiz`, `build/`, e acrescenta linhas ao `.gitignore`.
- Tests: cerca de 55 testes automáticos (Vitest, Testing Library e MSW), 5 a 8 por componente, mais testes de integração dos fluxos de cadastro, entrada, saída e expiração; piso de 80% de linhas.
- Correção em andamento (Fase H): vermelho mais escuro nas mensagens de erro dos campos, em `src/shared/theme.css`, e um caso novo no teste de contraste em `src/main.test.jsx`. O resto já está construído e não muda.

Base: `functional-spec`, `frontend-components`, `performance-design`, `security-design`, `logical-components`, `infrastructure-specification`, `cicd-pipeline`, `tech-stack-decisions`, `contract-summary`, `unit-of-work` (U1) e `requirements`. Postura de testes: test-after (implementar cada camada e, em seguida, escrever e rodar os testes dela), estratégia Standard, piso de 80% de linhas.

## Decisões de organização

- Código de aplicação na raiz do repositório (projeto novo, nada a modificar).
- Uma pasta por área e uma base compartilhada (ADR-001): `src/app` (casca, rotas, menu, guarda), `src/account` (cadastro e entrada), `src/shared` (ApiClient, SessionStore, configuração, blocos de tela, tema), `src/bible` e `src/quiz` (só as telas provisórias, que as partes u2-biblia e u3-quiz substituem sem mudar rota nem menu).
- Cada área registra suas rotas e itens de menu em `src/app/areas.js` (rótulo, rota, exige login), o encaixe previsto no contrato 4, e a página inicial tem um espaço reservado para o cartão do versículo.
- Elementos interativos recebem `data-testid`.
- Nenhum elemento de modelo de dados novo: a única coisa guardada é o token, em uma chave do armazenamento local (`NFR5.2`).

## Mudanças em arquivos que já existem

| Arquivo | Mudança | Motivo |
|---|---|---|
| `.gitignore` | Acrescentar, abaixo do bloco do AI-DLC e sem mexer nele: `node_modules/`, `dist/`, `coverage/`, `.env.local` | Sem isso o Git passaria a acompanhar milhares de arquivos de dependência e o arquivo real de configuração (NFR6.2). O projeto não pode ser construído com segurança sem essas linhas |

## Comandos que o plano roda

Todos na raiz do projeto, e cada um é criação de projeto novo (nada fora da pasta):

- `npm install` com as dependências listadas no passo 1, para gerar `package-lock.json`.
- `npm run verify` e `npx vitest run ...` (testes) ao longo dos passos.
- `git config core.hooksPath .githooks` (passo 14), que ativa o gancho de pré-envio só neste repositório. Se preferir ativar você mesmo, diga na aprovação.

Não instala nada além das dependências abaixo, não mexe na API e não publica nada.

## Passos

### Fase A: esqueleto e executor de testes

- [ ] **Passo 1 — Estrutura do projeto e configuração de produção** (NFR6.1, NFR6.2, NFR7.4, NFR5.5, NFR5.8, NFR2.1)
  Cria `package.json` (scripts `dev`, `build`, `build:publish`, `lint`, `format:check`, `test`, `test:coverage`, `check:build`, `audit`, `verify`; campo `engines`), `index.html` (idioma `pt-BR`, título, raiz do React), `vite.config.js` (plugin do React; `build.target` fixado nas duas últimas versões de Chrome, Edge e Firefox; plugin da política de conteúdo; checagem do modo de publicação, ver passo 14), `.env.example` com `VITE_API_URL`, `eslint.config.js`, `.prettierrc` e `.prettierignore`.
  Dependências de execução: `react`, `react-dom`, `react-router-dom`, `bootstrap`, `react-bootstrap`. Dependências de desenvolvimento: `vite`, `@vitejs/plugin-react`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `msw`, `eslint`, `@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `globals`, `prettier`, `eslint-config-prettier`. As versões são as estáveis na hora da instalação, fixadas pelo `package-lock.json`.
- [ ] **Passo 2 — Executor de testes e comando de testes da parte** (NFR7.1, NFR7.2)
  Configura o Vitest (ambiente `jsdom`, arquivo de preparação com `jest-dom` e o servidor MSW, cobertura V8 com piso de 80% de linhas em `src/**` e `build/**`, sem excluir arquivos para esconder falta de teste) e confirma o comando de testes da parte com um primeiro teste de fumaça do próprio executor. O comando está em `unit-test-instructions.md`.

### Fase B: configuração e armazenamento da sessão (camada de acesso a dados)

- [ ] **Passo 3 — Configuração** (NFR6.1, NFR1.1 a NFR1.3)
  `src/shared/config.js`: lê `VITE_API_URL` (no modo local, usa `http://localhost:3000` se faltar, valor de exemplo a confirmar contra a API; no modo de publicação nunca há valor padrão), remove barra final, e concentra as constantes de tempo (1 s, 5 s, 60 s).
- [ ] **Passo 4 — SessionStore** (US1.2, US1.3; NFR5.2, NFR5.4; AC1.2.3, AC1.2.5)
  `src/shared/sessionStore.js`: operações `start(token)`, `end(reason, generation?)`, `current()`, `subscribe(listener)`; uma única chave `jb.token` no armazenamento local; recuo para a memória se o armazenamento recusar gravar; número de geração somado a cada `start` e a cada `end`; `end` com geração faz comparar-e-limpar; estado inicial `signed-in` quando já há token guardado.
- [ ] **Passo 5 — Testes do SessionStore**
  Executa os testes do passo 4 (ver tabela de testes).

### Fase C: ApiClient (camada de endpoint)

- [ ] **Passo 6 — ApiClient** (US1.1, US1.2, US1.3; NFR1.1 a NFR1.3, NFR5.1, NFR5.3, NFR5.4, NFR5.5; AC1.1.1 a AC1.1.4, AC1.2.2, AC1.3.1, AC1.3.4)
  `src/shared/apiClient.js`: `register({name, email, password})`, `login({email, password})` e uma chamada genérica `request` para as próximas partes. Devolve sempre `{ok:true, data}` ou `{ok:false, kind}` com o mapeamento fechado do `functional-spec` (`email-in-use`, `bad-credentials`, `session-expired`, `already-answered`, `unavailable`, `unexpected`); aviso `loading` aos 1 s e `slow` aos 5 s por retorno de estado; cancelamento aos 60 s com `AbortController`; só anexa o cabeçalho de autorização quando a origem final é a configurada; recusa `http` quando a página está em `https`; descarta o corpo de `POST /register`; ao receber `session-expired` pede `sessionStore.end('rejected-token', geração anotada)`; aborta chamadas pendentes quando a sessão termina.
- [ ] **Passo 7 — Testes do ApiClient**
  Executa os testes do passo 6, com a API simulada pelo MSW.

### Fase D: lógica de formulários e de navegação (lógica de negócio)

- [ ] **Passo 8 — Validação e regras de navegação** (US1.1, US1.2, US1.4; AC1.1.2, AC1.2.4, AC1.3.2)
  `src/account/validation.js` (nome, e-mail com formato válido e senha: apenas não vazios, sem tamanho mínimo, conforme a decisão Q1 da especificação funcional) e `src/app/returnTo.js` (guardar e consumir a rota de origem em memória; gravado uma só vez na passagem `signed-in` para `signed-out` por `rejected-token`).
- [ ] **Passo 9 — Testes da lógica** (passo 8)

### Fase E: telas (comportamento do front-end)

- [ ] **Passo 10 — Base visual compartilhada** (NFR1.4, NFR3.1, NFR3.2, NFR4.1 a NFR4.3, NFR5.6; AC1.4.4)
  `src/shared/ui/`: `CampoDeFormulario` (rótulo obrigatório, erro ligado ao campo e anunciado, botão "Mostrar" da senha), `AvisoNaTela` (sucesso, informação, erro; sempre com texto, ícone nas de sucesso e erro), `EstadoDaChamada` (oculto, carregando, demora, erro com "Tentar de novo", vazio; anunciado sem mover o foco), `ErrorBoundary` ("Algo deu errado nesta área." com link para a página inicial). `src/shared/theme.css` com as variáveis azuis do Bootstrap, foco visível e contêiner de 1140 px também nas faixas `xl` e `xxl`; importado em um só lugar (`src/main.jsx`). Nenhuma inserção de HTML bruto.
- [ ] **Passo 11 — Casca da aplicação, menu, guarda e telas provisórias** (US1.2, US1.3, US1.4; AC1.2.4, AC1.3.1 a AC1.3.4, AC1.4.1 a AC1.4.4)
  `src/main.jsx`, `src/app/AppShell.jsx` (roteador, link "Pular para o conteúdo" como primeiro item focável, error boundary por área, escuta do SessionStore para aplicar a máquina de estados da sessão e levar a Entrar com o aviso de acesso expirado), `src/app/NavBar.jsx` (sem sessão: Bíblia, Entrar, Criar conta; logada: Bíblia, Quiz, Sair; item atual marcado como página atual e sublinhado; nome do site leva à página inicial), `src/app/ProtectedRoute.jsx`, `src/app/Home.jsx` (T1, com o espaço do cartão do versículo), `src/app/areas.js`, `src/bible/BibliaProvisoria.jsx`, `src/quiz/QuizProvisorio.jsx` (protegida).
- [ ] **Passo 12 — Cadastro e entrada** (US1.1, US1.2; AC1.1.1 a AC1.1.4, AC1.2.1, AC1.2.2)
  `src/account/CriarConta.jsx` (T2) e `src/account/Entrar.jsx` (T3): validação ao sair do campo e ao enviar; botão desativado com indicador desde o clique e proteção na ação contra envio duplo; foco inicial no primeiro campo; `email-in-use` com link para Entrar; `bad-credentials` mantém o e-mail e limpa a senha; `unavailable` e `unexpected` mostram a caixa de erro com "Tentar de novo" que reenvia os mesmos dados; depois do cadastro, e-mail sugerido e aviso "Conta criada. Entre para continuar."; usuária logada que abre T2 ou T3 vai para a página inicial.
- [ ] **Passo 13 — Testes das telas e fluxos de integração** (passos 10 a 12; ver tabela de testes)

### Fase F: construção, verificação e documentação

- [ ] **Passo 14 — Verificação de construção e de publicação** (NFR5.5, NFR5.7, NFR5.8, NFR7.3, NFR7.4)
  - `build/csp-plugin.js`: plugin do Vite que, só na construção (`apply: 'build'`), injeta no `index.html` a tag `meta http-equiv="Content-Security-Policy"` com `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' <origem da API>; object-src 'none'; base-uri 'self'; form-action 'self'`.
  - `build/publish-guard.js`: no modo de publicação, falha antes de gerar arquivos com "VITE_API_URL não foi definida" ou "VITE_API_URL precisa começar com https:// na publicação".
  - `build/check-build.js`: depois da construção local, procura em `dist/` referências carregáveis externas (atributos `src` e `href` com `http(s)://` no `index.html`; `@import` e `url(http...)` no CSS), com a origem da API como única exceção; confere que o `index.html` tem a tag da política e que o `connect-src` contém a origem da API; falha se não conseguir ler `dist/`.
  - `npm run audit` (`npm audit --audit-level=high`, que falha sem rede avisando que não conseguiu auditar) e `npm run verify` encadeando lint, estilo, testes com cobertura, construção local, `check:build` e auditoria.
  - `vercel.json` (cabeçalhos de segurança, cache e reescrita de rotas para `index.html`) e `.githooks/pre-push` (roda `npm run verify`); ativação com `git config core.hooksPath .githooks`.
  - Testes de `build/*` (função de busca de referências externas, guarda de publicação, plugin).
- [ ] **Passo 15 — Documentação e rastreabilidade**
  Comentários só onde a razão não é óbvia; `code-summary.md` com como rodar o projeto (dev, testes, `verify`, publicação, pré-requisitos de CORS e hospedagem), `traceability.json` e `source-manifest.json`.

### Fase G: correção do contraste (volta do Build and Test, 2026-12-20)

Os passos 1 a 15 estão prontos e não se repetem. Medições em `construction/build-and-test/test-results.md`.

- [ ] **Passo 16 — Cores do menu e do botão "Mostrar"** (NFR4.1)
  `src/shared/theme.css`, sem mudar componente, texto nem layout. O item da página atual continua branco e sublinhado.

  | Texto | Hoje | Depois |
  |---|---|---|
  | Itens do menu | branco a 55% sobre `#0a58ca`, 3,03:1 | branco a 90%, 5,53:1 |
  | Itens do menu com o mouse em cima | branco a 75%, 4,33:1 | branco, 6,44:1 |
  | Botão "Mostrar" (`.btn-outline-secondary`) | `#6c757d` sobre `#f8f9fa`, 4,45:1 | `#5c636a`, 5,78:1; com fundo cheio e texto branco, 6,09:1 |

- [ ] **Passo 17 — Teste do contraste** (passo 16; NFR4.1)
  Em `src/main.test.jsx`: lê as cores de `theme.css`, calcula os contrastes da tabela e exige pelo menos 4,5:1. Conferir que o teste falha sem a correção.
- [ ] **Passo 18 — Rastreabilidade e verificação**
  `traceability.json`: AC1.3.3 (volta ao quiz com rodada nova) aponta para `src/quiz/QuizArea.jsx`, no lugar de `src/quiz/QuizProvisorio.jsx`, que a u3-quiz removeu. Atualiza `code-summary.md` e roda `npm run verify`.

### Fase H: contraste das mensagens de erro (volta do Build and Test, 2026-12-23)

Os passos 1 a 18 estão prontos e não se repetem. Medições em `construction/build-and-test/test-results.md`: das 16 telas de erro, aviso, vazio e espera medidas, só estas duas ficaram abaixo do mínimo.

- [x] **Passo 19 — Cor das mensagens de erro dos campos** (NFR4.1)
  No `:root` de `src/shared/theme.css`, `--bs-form-invalid-color` (texto) e `--bs-form-invalid-border-color` (borda do campo) passam a usar o vermelho que o tema já tem em `--bs-danger`. Sem mudar componente, texto nem layout.

  | Texto | Hoje | Depois |
  |---|---|---|
  | "Informe seu nome." e as outras mensagens de erro de Criar conta e Entrar | `#dc3545` sobre `#f8f9fa`, 4,30:1 | `#b02a37`, 6,16:1 |

- [x] **Passo 20 — Teste do contraste** (passo 19; NFR4.1)
  Em `src/main.test.jsx`: mais um caso na tabela de contraste, para a mensagem de erro do campo sobre o fundo da página. Conferir que ele falha sem a correção.
- [x] **Passo 21 — Resumo e verificação**
  Atualiza `code-summary.md` e `source-manifest.json` e roda `npm run verify`.

## Histórias, critérios e passos

| História | Critérios | Passos |
|---|---|---|
| US1.1 Criar conta | AC1.1.1 a AC1.1.4 | 6, 8, 12 (testes: 7, 9, 13) |
| US1.1 | AC1.1.5 (o navegador chama a API) | pré-requisito externo (CORS na API); o código só chama a API pelo endereço configurado (passos 3 e 6); verificação no ponto de verificação de ponta a ponta |
| US1.2 Entrar e sair | AC1.2.1, AC1.2.2 | 6, 12 |
| US1.2 | AC1.2.3, AC1.2.5 | 4 (testes: 5) |
| US1.2 | AC1.2.4 | 8, 11 |
| US1.3 Sessão expirada | AC1.3.1, AC1.3.2, AC1.3.4 | 4, 6, 8, 11 (testes: 5, 7, 9, 13) |
| US1.3 | AC1.3.3 (rodada nova no quiz) | 11 (a tela do quiz abre sem estado de rodada); a verificação de ponta a ponta fica em u3-quiz |
| US1.4 Página inicial e menu | AC1.4.1 a AC1.4.3 | 11 |
| US1.4 | AC1.4.4 (teclado, rótulos, foco) | 10, 11, 12 |

## Testes (estratégia Standard, 5 a 8 por componente)

| Componente | Testes planejados | Quantidade |
|---|---|---|
| Configuração (`config.js`) | lê a variável; remove barra final; modo local usa o valor padrão; modo de publicação sem valor falha; constantes de tempo | 5 |
| SessionStore | grava e lê o token; recarrega com token guardado fica `signed-in`; `end` limpa e informa o motivo; comparar-e-limpar ignora geração antiga; armazenamento recusando gravar recua para a memória; só a chave do token é gravada (sem senha); `subscribe` avisa e cancela | 7 |
| ApiClient | mapeia cada linha da tabela de resultados (`ok`, `email-in-use`, `bad-credentials`, `session-expired` por 401 e por 400 "erro no token", `already-answered`, `unavailable`, `unexpected`); avisa `loading` a 1 s e `slow` a 5 s (relógio simulado); aborta aos 60 s; só anexa autorização na origem configurada; recusa `http` em página `https`; descarta o corpo do cadastro; duas recusas simultâneas encerram a sessão uma vez; recusa de sessão antiga não derruba a nova | 8 |
| Validação e `returnTo` | campos vazios; e-mail mal formado; e-mail válido; senha só não vazia; `returnTo` gravado uma vez e consumido | 5 |
| SharedUi (campo, aviso, estado da chamada, error boundary) | campo exige rótulo e liga o erro; senha alterna visibilidade; aviso com texto e ícone nas variantes de erro e sucesso; estado da chamada em cada situação e "Tentar de novo" repete; error boundary mostra a mensagem e o link e mantém o menu | 7 |
| AppShell, menu e guarda | menu sem sessão e com sessão; item atual marcado; nome do site leva à página inicial; "Pular para o conteúdo" é o primeiro foco; rota protegida sem sessão vai a Entrar sem aviso; "Sair" encerra e volta à página inicial sem reabrir o quiz ao usar "voltar"; página inicial nos dois estados | 7 |
| AccountArea (cadastro e entrada) | cadastro válido leva a Entrar com e-mail e aviso; validação impede o envio e aponta o campo; e-mail já usado mantém os dados; envio duplo bloqueado; entrada correta leva à página inicial logada; credenciais erradas mantêm o e-mail e limpam a senha; indisponível mostra "Tentar de novo" e reenvia; logada que abre T2 ou T3 vai à página inicial | 8 |
| Integração dos fluxos (AppShell + AccountArea + ApiClient + MSW) | cadastro, entrada e saída de ponta a ponta com a API simulada; expiração em tela protegida leva a Entrar com aviso e depois do login volta à tela; `already-answered` não pede login | 3 |
| Verificação de construção (`build/*`) | busca de referências externas acha `src` externo e `url(http...)` e ignora `data:` e o namespace dos SVGs; guarda de publicação falha sem https e sem variável; plugin injeta a política com a origem da API | 5 |

Total previsto: cerca de 55 testes. A cobertura de linhas de pelo menos 80% do projeto inteiro é verificada pelo comando de cobertura da parte e, depois, pela etapa Build and Test sobre o conjunto completo.

## O que não está neste plano

- Mudança na API (CORS, 401 na expiração, correções do cadastro): é tarefa na API, fora deste repositório; o plano só a registra como pré-requisito do ponto de verificação de ponta a ponta.
- Publicação na Vercel e ajuste do painel: depois, conforme `cicd-pipeline.md`.
- Bíblia, quiz, versículo do dia e perfil: partes u2-biblia, u3-quiz e u4-extras.
- Lighthouse e verificação nos três navegadores: manuais, no ponto de verificação.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementar cada camada testável aplicável e, em seguida, escrever e executar os testes dessa camada.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: na entrevista (Q4), a escolha foi escrever os testes depois do código de cada parte, que é a ordem padrão do framework e a de menor atrito para quem trabalha sozinho e ainda está aprendendo front-end.\n- **Ordering**: Implementar cada camada testável aplicável e, em seguida, escrever e executar os testes dessa camada.\n- **Cobertura**: piso de 80% de cobertura de linhas e execução automática dos testes antes de integrar (padrão do plano `mvp`, mantido na entrevista, Q5).\n- **Estratégia de testes**: segue a `Test Strategy` ativa; os pisos do plano são aditivos e não a reduzem.\n- **Em aberto**: ferramentas de teste e de cobertura dependem da ferramenta de front-end, que ainda não foi escolhida; serão definidas junto com ela em etapas posteriores."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:6ffd566e2773385ecdb50932d77bf0f8198d0d3c87d58de5f8592ca8ec855f88",
  "contract_sha256": "sha256:ec0cf3a7afc9fd4fe3bf355194f04863f399aa53f637f8df30671896349ced80"
}
```
