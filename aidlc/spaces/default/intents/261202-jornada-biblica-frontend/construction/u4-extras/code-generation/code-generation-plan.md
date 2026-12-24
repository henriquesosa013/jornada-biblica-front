# Plano de Geração de Código — u4-extras

## Summary

- Builds: o cartão "Um versículo para você" na página inicial (para qualquer pessoa; some se a chamada falhar) e a tela "Perfil" para quem está logada, com nome, e-mail e pontuação, mais o item "Perfil" no menu.
- Touches: arquivos novos em `src/bible/` (cartão e adaptador) e `src/account/` (perfil e adaptador), e mudanças pequenas em `src/app/areas.js`, `src/app/Home.jsx`, `src/shared/apiClient.js` (chamadas com login sem cache do navegador) e `src/test/server.js`.
- Tests: cerca de 30 testes automáticos (Vitest, Testing Library e MSW), 5 a 8 por componente, mais os fluxos com a API simulada; piso de 80% de linhas do projeto inteiro, sem dependência nova.

Base: `functional-spec`, `frontend-components`, `performance-design`, `security-design`, `logical-components`, `infrastructure-specification`, `cicd-pipeline`, `tech-stack-decisions`, `contract-summary` (contratos 1, 2 e 4), `unit-of-work` (U4) e `requirements`. Postura de testes: test-after, estratégia Standard, piso de 80% de linhas.

## Decisões de organização

- A base já existe. Cartão e adaptador do versículo em `src/bible/`; perfil e adaptador em `src/account/`, ao lado dos testes.
- Sem dependência nova; sem mudança em `package.json`, no arquivo de travamento, na configuração do Vite, do Vitest e do ESLint, no `vercel.json` nem no `.gitignore`.
- Nada é gravado no navegador; os elementos interativos recebem `data-testid`.

## Mudanças em arquivos que já existem

| Arquivo | Mudança | Motivo |
|---|---|---|
| `src/app/areas.js` | Entrada "Perfil" (`/perfil`, com login) logo depois do Quiz | US5.1; a ordem do registro é a do menu |
| `src/app/Home.jsx` | O lugar reservado recebe o cartão do versículo | US4.1 |
| `src/shared/apiClient.js` | `cache: 'no-store'` nas chamadas com login | NFR5.1: dados pessoais fora do cache do navegador |
| `src/test/server.js` | Resposta padrão do MSW para `GET /bible/verseday` | A página inicial passa a fazer essa chamada nos testes |
| Testes existentes | Ajustes que o item de menu e o cartão exigirem, sem enfraquecer o que verificam | A tela mudou |

## Comandos que o plano roda

- `npx vitest run src/bible src/account src/app src/shared` ao longo dos passos.
- `npm run verify` no fim.
- Nada é instalado, publicado ou commitado, e a API não é alterada.

## Passos

### Fase A: base

- [x] **Passo 1 — Resposta padrão da API simulada e `no-store` no ApiClient** (NFR5.1, NFR7.1)
  Acrescenta o versículo de exemplo em `src/test/server.js`; em `apiClient.js`, as chamadas com `auth` enviam `cache: 'no-store'`. Teste do ApiClient para os dois casos (com e sem login).

### Fase B: adaptadores (camada de acesso a dados)

- [x] **Passo 2 — `versiculoApi.js` e `perfilApi.js`** (FR5.1, FR6.1; NFR5.3, NFR5.6, NFR5.9)
  Versículo sem token; perfil com `auth: true`; validação de formato da tabela do `security-design`; o perfil devolve só `name`, `email` e `score`.
- [x] **Passo 3 — Testes dos adaptadores**

### Fase C: telas

- [x] **Passo 4 — Cartão do versículo** (US4.1; AC4.1.1, AC4.1.2; NFR1.1 a NFR1.4, NFR3.1, NFR4.3)
  `src/bible/VersiculoDoDia.jsx`: região `aria-live` sempre presente; carregando em 1 s, demora aos 5 s; texto e referência "<livro> <capítulo>:<número>"; vazio em qualquer falha; proteção de erro própria; colocado em `Home.jsx`.
- [x] **Passo 5 — Tela Perfil e menu** (US5.1; AC5.1.1, AC5.1.2; NFR1.1 a NFR1.3, NFR4.2, NFR5.4)
  `src/account/Perfil.jsx`: título "Perfil", lista "Nome", "E-mail", "Pontuação", carregando, demora, erro com "Tentar de novo" (foco no título); `session-expired` sem erro próprio; entrada em `areas.js`.
- [x] **Passo 6 — Testes das telas e dos fluxos** (passos 4 e 5)

### Fase D: verificação e documentação

- [x] **Passo 7 — Verificação completa**
  `npm run verify`; o piso de 80% não muda; problema de estilo ou de `check:build` se corrige no código, não na regra.
- [x] **Passo 8 — Documentação e rastreabilidade**
  `code-summary.md`, `traceability.json` e `source-manifest.json`.

## Histórias, critérios e passos

| História | Critérios | Passos |
|---|---|---|
| US4.1 Versículo na página inicial | AC4.1.1, AC4.1.2 | 2, 4 (testes: 3, 6) |
| US5.1 Ver o próprio perfil | AC5.1.1, AC5.1.2 | 2, 5 (testes: 3, 6) |

## Testes (estratégia Standard, 5 a 8 por componente)

| Componente | Testes planejados | Quantidade |
|---|---|---|
| Adaptadores (`versiculoApi`, `perfilApi`) e `no-store` | formato válido e inválido (inclui nulo e lista); falhas passam adiante; versículo sem token mesmo logado; perfil com token e campos extras descartados; `no-store` só com login | 8 |
| Cartão do versículo | página completa com a chamada pendente; texto e referência; marcação aparece literal; carregando e demora; falha, 60 s e formato inválido deixam o lugar vazio; o versículo pronto está dentro da região `aria-live`; resposta depois de sair é ignorada | 7 |
| Perfil | nome, e-mail e pontuação; carregando, demora e erro; "Tentar de novo" com foco no título; marcação no nome aparece literal; nada gravado nem escrito em `console` | 7 |
| Fluxos (AppShell + MSW) | "Perfil" no menu só com sessão, na ordem certa; `/perfil` sem sessão pede login e volta; token recusado (401 e "erro no token") leva a Entrar sem erro do perfil; versículo com falha não atrapalha os botões; arquivos novos sem `sessionStore`, `localStorage` ou `sessionStorage` | 7 |

Total previsto: cerca de 29 testes novos.

## O que não está neste plano

- Verificação com a API local, três navegadores, 1024 px, Lighthouse e política de conteúdo no navegador: manuais (`monitoring-design.md`).
- Editar perfil, favoritos, compartilhar versículo, mudanças na API e publicação.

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
