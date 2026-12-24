## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T17:40:55Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | build/publish-guard.js > resolveBuildApiUrl (`apiUrl.startsWith('https://')`) | A verificação de https distingue maiúsculas de minúsculas: `HTTPS://api.exemplo.com` seria recusada na publicação, embora seja um endereço https válido. Falha para o lado seguro (recusa), mas a mensagem de erro confunde quem escreveu o esquema em maiúsculas. | Comparar o protocolo por `new URL(apiUrl).protocol === 'https:'` (ou converter para minúsculas) e acrescentar um teste. | Accepted risk |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > linha NFR5.1 ("ao falhar o login, o campo de senha é limpo") e src/account/Entrar.jsx > send() | O desenho diz que a senha é limpa em qualquer falha de login, mas o código só a limpa em `bad-credentials`. Em `unavailable` e `unexpected` a senha continua no estado da tela para o "Tentar de novo" reenviar os mesmos dados, como pede a F3 passo 4 do functional-spec. O código segue a F3, e o texto do NFR5.1 fica mais amplo do que o comportamento. Não há vazamento: a senha fica só em memória da tela. | Ajustar o texto do NFR5.1 em security-design.md para "ao receber credenciais incorretas" e registrar que, em falha de rede ou de servidor, a senha fica em memória até o reenvio ou a saída da tela. | Accepted risk |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/unit-test-instructions.md > comando `npx vitest run src build` | Rodando no Git Bash depois de um `cd` (o diretório de trabalho passa para a forma `/c/Users/...`), as 10 suítes falham com "Vitest failed to find the runner" em `src/test/setup.js:7`. O mesmo comando passa (10 arquivos, 87 testes) no PowerShell e na primeira execução a partir do diretório original. Em Windows, quem seguir as instruções por esse caminho pode ver uma falha que não vem do código. | Acrescentar às instruções uma nota: no Windows, rodar os testes no PowerShell ou no terminal aberto na raiz do projeto, sem trocar o formato do diretório. | Accepted risk |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/code-summary.md > "Testes" e "Verificações ainda por fazer à mão" | A cobertura de 98,68% é real, mas a política de conteúdo com `style-src 'self'` e o React Bootstrap só foi conferida em arquivo (a tag existe no `dist/index.html` e o `check:build` passa). Nenhum teste automático carrega a página sob a CSP. O próprio resumo lista a verificação no navegador como pendente. | Manter a verificação manual (console sem violação de CSP, em Chrome, Edge e Firefox) como condição do ponto de verificação de ponta a ponta, antes de aprovar a fatia como esqueleto verificado. | Accepted risk |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| npx vitest run src build | PASS: 28 arquivos, 269 testes | Inclui o novo bloco "contraste do tema (NFR4.1)" em src/main.test.jsx |
| npm run verify | PASS: build, check:build ("sem referências externas; política de conteúdo presente e com a API") e audit (0 vulnerabilidades) | Verificação registrada da Construção concluída sem falhas |

### Summary

Os passos 16 a 18 estão coerentes com o plano: theme.css troca só cores (itens do menu para branco a 90% e branco no hover, "Mostrar" para #5c636a), com o seletor do Bootstrap repetido para manter a especificidade. O teste lê o CSS real do Bootstrap com as trocas por cima, exige pelo menos 4,5:1 em sete estados e confere a ordem de importação. AC1.3.3 em traceability.json aponta para src/quiz/QuizArea.jsx, que existe. O manifesto lista só as duas escritas desta tentativa. Nenhum achado novo.
