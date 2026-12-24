# Plano de Geração de Código — u3-quiz

## Summary

- Builds: o quiz para quem está logada (telas T6 e T7): rodada de até 3 perguntas, uma por vez, com "certo" ou "errado" e a alternativa certa na hora, resultado da rodada com a pontuação total, "Jogar de novo" e as falhas com "Tentar de novo"; substitui a tela provisória do Quiz.
- Touches: a pasta `src/quiz/` (área, pergunta, caixa de resultado, resultado da rodada, redutor da rodada, adaptador das chamadas, estilos) e mudanças pequenas em `src/app/areas.js`, `src/app/AppShell.test.jsx`, `src/app/flows.integration.test.jsx` e `src/test/server.js`; remove `QuizProvisorio.jsx`.
- Tests: cerca de 45 testes automáticos (Vitest, Testing Library e MSW), 5 a 8 por componente, mais os fluxos do quiz de ponta a ponta com a API simulada; piso de 80% de linhas do projeto inteiro, sem dependência nova.

Base: `functional-spec`, `frontend-components`, `performance-design`, `security-design`, `logical-components`, `infrastructure-specification`, `cicd-pipeline`, `tech-stack-decisions`, `contract-summary` (contratos 1, 3 e 4), `unit-of-work` (U3) e `requirements`. Postura de testes: test-after, estratégia Standard, piso de 80% de linhas.

## Decisões de organização

- A base da u1-conta já existe: nada de criar projeto. Tudo da área em `src/quiz/`, ao lado dos seus testes.
- Sem dependência nova; sem mudança em `package.json`, no arquivo de travamento, na configuração do Vite, do Vitest, do ESLint, no `vercel.json` nem no `.gitignore`.
- A rota continua `/quiz`, protegida por login; o menu não muda.
- O estado da rodada fica num redutor puro; a pontuação vem da API; nada é gravado no navegador.
- Os elementos interativos recebem `data-testid`; a tela mantém `data-testid="tela-quiz"`.
- O ApiClient e os componentes compartilhados não mudam.

## Mudanças em arquivos que já existem

| Arquivo | Mudança | Motivo |
|---|---|---|
| `src/app/areas.js` | O registro do Quiz passa a usar a área nova | Escopo da u3-quiz |
| `src/quiz/QuizProvisorio.jsx` | Removido (substituído por `QuizArea.jsx`) | A tela provisória deixa de existir |
| `src/app/AppShell.test.jsx` e `src/app/flows.integration.test.jsx` | Ajustam o que dependia do texto "Em construção"; as verificações de login, sessão e rota continuam | A tela mudou |
| `src/test/server.js` | Acrescenta respostas padrão do MSW para `GET /questions`, `POST /questions/answer` e `GET /users/me`, com dados de exemplo exportados | Os testes da casca que abrem `/quiz` passam a fazer chamadas |

## Comandos que o plano roda

- `npx vitest run src/quiz src/app` ao longo dos passos.
- `npm run verify` no fim (estilo, testes com cobertura, construção, verificação da construção e auditoria).
- Nada é instalado, publicado ou commitado, e a API não é alterada.

## Passos

### Fase A: base dos testes

- [x] **Passo 1 — Respostas padrão da API simulada** (NFR7.1)
  Em `src/test/server.js` acrescenta as três rotas do quiz com três perguntas de exemplo (sem a alternativa certa, como a API), a resposta ao envio e a pontuação, exportadas para os testes.

### Fase B: adaptador das chamadas (camada de acesso a dados)

- [x] **Passo 2 — Adaptador `quizApi.js`** (US3.1, US3.2; NFR5.3, NFR5.6, NFR5.9)
  `src/quiz/quizApi.js`: `carregarRodada(apiClient, opcoes)`, `enviarResposta(apiClient, { questionid, answer }, opcoes)` e `lerPontuacao(apiClient, opcoes)`, todas com `auth: true`. Valida o formato (tabela do `security-design`): perguntas sem repetição de `_id` e no máximo 3; `iscorrect` booleano; `correctAnswer` só se for inteiro dentro das alternativas; `score` inteiro. Corpo nulo ou fora do formato vira `{ok:false, kind:'unexpected'}`. Guarda só os campos que a tela usa.
- [x] **Passo 3 — Testes do adaptador**

### Fase C: regras da rodada (lógica de negócio)

- [x] **Passo 4 — Redutor `rodada.js`** (US3.1 a US3.4; NFR1.4, NFR5.9)
  Máquina de estados do `functional-spec`: fases da rodada e da pergunta, contagem de acertos, de perguntas contadas e de fora da conta; ação de chamada carrega número da rodada e posição, e a atrasada é ignorada; escolha fora do intervalo ou fora de `escolhendo` é ignorada.
- [x] **Passo 5 — Testes do redutor**

### Fase D: telas (comportamento do front-end)

- [x] **Passo 6 — Área, pergunta e resultado** (US3.1 a US3.4; AC3.1.1 a AC3.4.2; NFR1.1 a NFR1.4, NFR3.1, NFR3.2, NFR4.1 a NFR4.3, NFR5.2, NFR5.4, NFR5.10)
  Em `src/quiz/`: `QuizArea.jsx` (título "Quiz", `data-testid="tela-quiz"`, efeito de carregar com limpeza, envio só no clique com trava por referência desligada em `finally`, destinos de foco), `PerguntaAtual.jsx` ("Pergunta n de N", `<progress>`, `fieldset` com as alternativas como opções de seleção única, travadas com `aria-disabled`, botão "Responder" / "Próxima pergunta" / "Ver resultado", erro de envio logo depois do botão), `CaixaDeResultado.jsx` (`role="status"`, focável, ícone e texto), `ResultadoDaRodada.jsx` ("Você acertou X de N", nota de fora da conta, linha da pontuação com carregando e erro próprios, "Jogar de novo" e "Voltar ao início") e `quiz.css` (cores sólidas dos estados, sem opacidade reduzida; cartão central). `session-expired` não muda nada na tela.
- [x] **Passo 7 — Troca da tela provisória e ajuste dos testes da casca**
  `src/app/areas.js` passa a usar `QuizArea`; remove `src/quiz/QuizProvisorio.jsx`; ajusta os dois arquivos de teste da casca.
- [x] **Passo 8 — Testes das telas e dos fluxos** (passos 6 e 7; ver tabela de testes)

### Fase E: verificação e documentação

- [x] **Passo 9 — Verificação completa**
  Roda `npm run verify`. A cobertura de linhas do projeto inteiro continua acima de 80%, sem alterar o piso; se o estilo ou `check:build` reprovarem por causa da área, o código é corrigido, não a regra.
- [x] **Passo 10 — Documentação e rastreabilidade**
  Comentários só onde a razão não é óbvia; `code-summary.md` (o que foi feito, o que foi verificado, o que ficou para a verificação manual com a API local), `traceability.json` e `source-manifest.json`.

## Histórias, critérios e passos

| História | Critérios | Passos |
|---|---|---|
| US3.1 Responder uma rodada | AC3.1.1 a AC3.1.6 | 2, 4, 6 (testes: 3, 5, 8) |
| US3.2 Resultado e nova rodada | AC3.2.1 a AC3.2.3 | 4, 6 (testes: 5, 8) |
| US3.3 Só perguntas novas | AC3.3.1 a AC3.3.3 | 2, 6 (testes: 3, 8); AC3.3.1 só se confirma com a API alterada |
| US3.4 Falhas no envio | AC3.4.1, AC3.4.2 | 4, 6 (testes: 5, 8) |
| US1.3 Sessão expirada no quiz | AC1.3.3 | 6, 7 (testes: 8) |

## Testes (estratégia Standard, 5 a 8 por componente)

| Componente | Testes planejados | Quantidade |
|---|---|---|
| Adaptador (`quizApi.js`) | perguntas válidas, repetidas e mais de 3; formato inválido e corpo nulo; resposta certa, errada, com `correctAnswer` ausente ou inválido; "já respondida"; pontuação inteira e inválida; as três chamadas levam o token e o envio leva só `questionid` e `answer` | 8 |
| Redutor (`rodada.js`) | carregar com 0, 1 e 3 perguntas; escolher, inclusive índice inválido; enviar sem escolha não muda; acerto, erro e fora da conta; contagem X de N; ação atrasada de outra rodada ou posição ignorada; jogar de novo zera tudo | 8 |
| Pergunta e caixa de resultado | "Responder" desativado sem escolha; um só `POST` com dois cliques e `Enter` repetido, inclusive em modo estrito; "Certo!" e "Errado. A resposta certa é: ..." com as marcas; sem `correctAnswer` nada é marcado; alternativas travadas sem `disabled`; texto com marcação aparece literal; progresso e status com nome | 8 |
| Falhas e foco | erro ao carregar e "Tentar de novo"; aviso de demora (rodada e envio); erro aos 60 s; falha no envio mantém a escolha e reenvia a mesma; "já respondida"; foco na caixa, na pergunta seguinte, em "Fim da rodada" e depois de cada "Tentar de novo" | 8 |
| Resultado da rodada | "Você acertou X de N"; nota de fora da conta no singular e no plural; nenhuma contada; pontuação carregando, erro só na linha e nova tentativa; "Jogar de novo" busca outra rodada; "Voltar ao início" | 7 |
| Fluxos de integração (AppShell + QuizArea + ApiClient + MSW) | rodada completa; sem perguntas novas vai para a Bíblia; token recusado vai para Entrar sem erro do quiz e volta com rodada nova; sair no meio e voltar começa outra; resposta atrasada de rodada abandonada não aparece; nada além do token no armazenamento; nenhum arquivo de `src/quiz/` menciona `sessionStore`, `localStorage` ou `sessionStorage` | 7 |

Total previsto: cerca de 46 testes novos ou alterados. O piso de 80% de linhas é verificado no projeto inteiro e depois na etapa Build and Test.

## O que não está neste plano

- Verificação com a API local de verdade (CORS com `Authorization`, FR7.2 e FR7.3), Chrome, Edge e Firefox, 1024 px, Lighthouse e política de conteúdo no navegador: manuais (`monitoring-design.md`).
- Mudanças na API, publicação na Vercel.
- Versículo do dia e perfil (u4-extras), ranking e histórico.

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
