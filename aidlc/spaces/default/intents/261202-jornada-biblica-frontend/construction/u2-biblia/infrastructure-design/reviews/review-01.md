## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T15:34:09Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/infrastructure-design/traceability.json > coverage NFR2.1, NFR5.7, NFR5.8 | Três linhas OK apontam para texto que não existe em `cicd-pipeline.md`. NFR2.1 cita "alvo de compilação herdado da u1-conta (cicd-pipeline.md)", mas o documento não menciona alvo de compilação (o alvo `BROWSER_TARGETS` está só em `vite.config.js`). NFR5.7 cita "check:build da u1-conta", mas o documento só diz "Verificação de referências externas" e nunca nomeia `check:build`. NFR5.8 cita "npm ci e npm audit do verify", mas o documento só diz "instalação" e "Sem mudança"; `npm audit` e `npm ci` não aparecem. Os fatos são verdadeiros (`vite.config.js`, `build/check-build.js` e o script `verify` do `package.json` os confirmam), mas a rastreabilidade promete um texto que o leitor não encontra. | Acrescentar ao `cicd-pipeline.md` uma frase para cada item (alvo `chrome140/edge140/firefox140` em `vite.config.js`; `check:build` confere a política de conteúdo e referências externas em `dist/`; `npm audit --audit-level=high` e instalação reprodutível no `verify`) ou reapontar as três linhas para os arquivos que de fato contêm o fato. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/infrastructure-design/monitoring-design.md > Metrics & KPIs, linha "Violações da política de conteúdo" | A política de conteúdo só é injetada na construção (`build/csp-plugin.js`: `apply: 'build'`; o servidor de desenvolvimento não a aplica). A linha diz "Console do navegador, à mão" no "ponto de verificação" sem dizer contra qual versão. Se for conferida em `npm run dev`, zero violações é um falso positivo. | Dizer que essa conferência vale só contra a construção (`npm run build` com pré-visualização, ou o site publicado), nunca contra `npm run dev`. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/infrastructure-design/monitoring-design.md > Verificação pós-publicação, item 5 | O resultado esperado é "estado vazio ou 'Escolha um capítulo.'", ambíguo para um item que deve ser checável. O `functional-spec.md` define cada caso: `/biblia/Gênesis/abc` mostra "Escolha um capítulo." na coluna Texto; um livro inexistente mostra o estado vazio da coluna Capítulos. | Separar em dois resultados esperados, um por endereço, iguais ao `functional-spec.md`. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/infrastructure-design/infrastructure-specification.md > Deployment, linha "Rotas com subcaminhos" | A afirmação central confere: a regra `/((?!assets/).*)` do `vercel.json` captura qualquer caminho fora de `/assets/`, inclusive com acentos e `%20`, e o ramo `no-cache` usa o mesmo padrão. Mas o texto não diz que a rota de React Router da área precisa cobrir subcaminhos (`/biblia/*`), e hoje `App` registra `path={area.path}` por área. Sem isso, a reescrita entrega o `index.html` e o `path="*"` redireciona para `/`. O `cicd-pipeline.md` lista `areas.js` como alterado, mas a infraestrutura não registra essa dependência. | Acrescentar uma linha dizendo que o caminho da área precisa aceitar subcaminhos no roteador, para a reescrita da hospedagem funcionar de ponta a ponta, e apontar o desenho funcional ou a alteração de `areas.js` que a garante. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência manual de `vercel.json` | Reescrita `/((?!assets/).*)` e `Cache-Control: no-cache` com o mesmo padrão | A afirmação de cobertura das rotas `/biblia/<livro>/<capítulo>` com espaços, acentos e `%20` é verdadeira. |
| Conferência manual de `build/csp-plugin.js` | `connect-src 'self' <origem da API>`; `style-src 'self'` | As três chamadas `GET /bible/*` são da origem da API, então estão cobertas. O estilo vem de arquivo (`bible.css`), sem `unsafe-inline`, o que é coerente. |
| Conferência de `src/shared/apiClient.js` | Cabeçalhos padrão `{ Accept: 'application/json' }`; `Authorization` só com `auth`; `Content-Type` só com corpo | A afirmação de CORS procede: `GET` simples, sem pré-verificação, ainda exigindo `Access-Control-Allow-Origin` na resposta. |
| Conferência de `vite.config.js` e `package.json` | `include: src/**/*.test.{js,jsx}`; cobertura em `src/**`; `npm test` roda `vitest run src build`; `verify` encadeia lint, formato, cobertura (piso de 80% de linhas), build, `check:build` e audit | Os testes em `src/bible/**` entram no `verify` e na cobertura, como o documento afirma. |
| Conferência de `eslint.config.js` | `react/no-danger: error` e `no-restricted-syntax` para `dangerouslySetInnerHTML` existem. `reactHooks.configs.flat.recommended` (versão 7.1.1) é usado | A regra contra HTML bruto existe. A regra de estado dentro de efeito vem do preset recomendado, que o arquivo não nomeia; o preset, e não uma regra explícita, é o que a sustenta. |
| Dependências novas | `package.json` não precisa de alteração e `check-build.js` barra referências externas | Nenhuma dependência nova nem referência estática externa é implícita. |

### Summary

A infraestrutura existente de fato atende ao que a área pede: reescrita e cache cobrem as rotas, `connect-src` cobre as três chamadas, o CORS está tecnicamente certo e os testes entram no `verify`. As ressalvas são de rastreabilidade (três linhas OK apontam para texto ausente em `cicd-pipeline.md`) e de precisão do roteiro manual. Nenhuma delas pede infraestrutura nova, então o veredito é READY, com um Major e três Minor a corrigir.
