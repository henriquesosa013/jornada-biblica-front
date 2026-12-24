## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T15:24:26Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/nfr-requirements/security-requirements.md > NFR5.9 | A lista de testes (`&`, `/`, `?`, acentos; capítulo `abc`, `0`, `-1`, `1.5`) não inclui codificação percentual malformada no endereço (por exemplo `/biblia/%E0%A4%A/1` ou um `%` solto). Se a área decodificar o trecho do caminho por conta própria depois do React Router, isso lança erro de decodificação e derruba a tela (hoje só o ErrorBoundary da área impede algo pior). Também não há regra para livro vazio. | Acrescentar a NFR5.9 casos de teste com `%` malformado e nome de livro vazio, com resultado esperado: a tela mostra o estado "sem escolha" ou vazio e nenhuma chamada além das listas. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/nfr-requirements/security-requirements.md > Sessão e token (NFR5), numeração | O texto diz que "a tabela abaixo diz o que vale e o que não", mas a numeração salta de NFR5.1 para NFR5.3 e de NFR5.5 para NFR5.6, sem registrar os IDs omitidos (5.2 e 5.4, que o ApiClient da u1-conta cita no código) como não aplicáveis. Quem lê não sabe se foram esquecidos ou dispensados. | Acrescentar uma linha curta dizendo que os requisitos de sessão da u1-conta que não se aplicam a uma tela sem login (guardar ou limpar sessão, token recusado) não valem aqui, e por quê. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/nfr-requirements/tech-stack-decisions.md > Mudanças em arquivos da u1-conta | A tabela declara `areas.js`, `AppShell.jsx` e `BibliaProvisoria.jsx`, mas não os testes existentes. `src/app/AppShell.test.jsx` (linhas 31 a 35) já depende da rota `/biblia`, do `aria-current` do menu e do título "Bíblia" da tela provisória, e a nova rota com curinga precisa de teste próprio (`routePath` presente e ausente). Sem isso, a mudança em arquivos da u1-conta fica descrita pela metade e pesa no piso de 80% (NFR7.2). | Listar `AppShell.test.jsx` (e `areas`, se houver teste) como arquivos tocados, e incluir um teste de `routePath` com curinga e de `aria-current` do menu em subcaminhos em NFR7.1. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/nfr-requirements/tech-stack-decisions.md > NFR6.1 e NFR8.1 | NFR6.1 verifica "nenhum endereço fixo no código da área" apenas com um teste que injeta um ApiClient, o que não prova ausência de endereço fixo. NFR8.1 cobre só a regra de reescrita para `index.html`; a parte da NFR8 sobre publicação automática, em ambiente único e gratuito, é apenas herdada e não aparece como herdada. A reescrita foi confirmada em `vercel.json` (`/((?!assets/).*)` para `/index.html`). | Em NFR6.1, trocar a verificação por um critério checável (por exemplo, a regra de lint ou uma busca que falha se `http://` ou `https://` aparecer em `src/bible/**`). Em NFR8.1, dizer que a publicação automática vem da u1-conta, sem mudança. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência manual de `traceability.json` contra os documentos | PASS: NFR1 a NFR8 cobertos; todos os alvos existem (NFR1.1 a 1.5, 2.1, 3.1 e 3.2, 4.1 a 4.4, 5.1, 5.3, 5.5 a 5.9, 6.1, 7.1 a 7.3, 8.1) | A cobertura é genuína; os alvos de NFR5 pulam 5.2 e 5.4 (ver achado Minor). |
| `ApiClient.request` com `auth` padrão `false` (src/shared/apiClient.js, linhas 126 a 133) | PASS | Os cabeçalhos são só `Accept` (e `Content-Type` com corpo); `Authorization` só é montado dentro de `if (auth)`. NFR5.3 é verdadeira. A origem é validada antes do envio (linha 122). |
| Textos e tempos herdados (`EstadoDaChamada.jsx`, `config.js` TIMING 1000, 5000 e 60000 ms) | PASS | `SLOW_TEXT` e "Tentar de novo" coincidem com NFR1.2 e NFR1.3. |
| `vite.config.js` (cobertura) e `eslint.config.js` | PASS | O piso `lines: 80` cobre todo `src/**`; `react/no-danger` e o bloqueio de `dangerouslySetInnerHTML` existem, como NFR5.6 afirma. |
| `theme.css` (1140 px) e `index.html` (`lang="pt-BR"`) | PASS | NFR3.2 e NFR4.4 conferem com o código. |
| `build/check-build.js` | PASS com ressalva | Examina só HTML e CSS gerados; basta para a afirmação de NFR5.7 (scripts entram por `src` no HTML e o CSP `connect-src` limita chamadas). |

### Summary

Os requisitos NFR1 a NFR8 estão cobertos por IDs detalhados que existem de fato, as afirmações sobre a base da u1-conta batem com o código (inclusive NFR5.3: sem `auth`, nenhum cabeçalho de autorização é enviado) e não contradizem o `functional-spec`. Restam apenas quatro pontos Minor, de testes ausentes e de verificações fracas, que não impedem a construção.
