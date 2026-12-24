## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-23T22:16:43Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | build/publish-guard.js > resolveBuildApiUrl (`apiUrl.startsWith('https://')`) | A verificação de https distingue maiúsculas de minúsculas: `HTTPS://api.exemplo.com` seria recusada na publicação, embora seja um endereço https válido. Falha para o lado seguro (recusa), mas a mensagem de erro confunde quem escreveu o esquema em maiúsculas. | Comparar o protocolo por `new URL(apiUrl).protocol === 'https:'` (ou converter para minúsculas) e acrescentar um teste. | Accepted risk |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > linha NFR5.1 ("ao falhar o login, o campo de senha é limpo") e src/account/Entrar.jsx > send() | O desenho diz que a senha é limpa em qualquer falha de login, mas o código só a limpa em `bad-credentials`. Em `unavailable` e `unexpected` a senha continua no estado da tela para o "Tentar de novo" reenviar os mesmos dados, como pede a F3 passo 4 do functional-spec. O código segue a F3, e o texto do NFR5.1 fica mais amplo do que o comportamento. Não há vazamento: a senha fica só em memória da tela. | Ajustar o texto do NFR5.1 em security-design.md para "ao receber credenciais incorretas" e registrar que, em falha de rede ou de servidor, a senha fica em memória até o reenvio ou a saída da tela. | Accepted risk |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/unit-test-instructions.md > comando `npx vitest run src build` | Rodando no Git Bash depois de um `cd` (o diretório de trabalho passa para a forma `/c/Users/...`), as 10 suítes falham com "Vitest failed to find the runner" em `src/test/setup.js:7`. O mesmo comando passa (10 arquivos, 87 testes) no PowerShell e na primeira execução a partir do diretório original. Em Windows, quem seguir as instruções por esse caminho pode ver uma falha que não vem do código. | Acrescentar às instruções uma nota: no Windows, rodar os testes no PowerShell ou no terminal aberto na raiz do projeto, sem trocar o formato do diretório. | Accepted risk |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/code-summary.md > "Testes" e "Verificações ainda por fazer à mão" | A cobertura de 98,68% é real, mas a política de conteúdo com `style-src 'self'` e o React Bootstrap só foi conferida em arquivo (a tag existe no `dist/index.html` e o `check:build` passa). Nenhum teste automático carrega a página sob a CSP. O próprio resumo lista a verificação no navegador como pendente. | Manter a verificação manual (console sem violação de CSP, em Chrome, Edge e Firefox) como condição do ponto de verificação de ponta a ponta, antes de aprovar a fatia como esqueleto verificado. | Accepted risk |
| R-05 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/unit-test-instructions.md > "Comando de testes desta parte" | O texto diz que `npx vitest run src build` roda só os testes desta parte. Hoje o comando roda o projeto inteiro: 28 arquivos e 270 testes, incluindo os de `src/bible` e `src/quiz`. Quem seguir a instrução pode atribuir à u1-conta uma falha de outra parte. O parágrafo de "Cobertura" também supõe que `src/` só tem u1-conta. | Atualizar as duas frases para dizer que o comando roda todos os testes de `src/` e `build/`, ou trocar o comando por um que liste só os arquivos de teste da u1-conta. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run src build` (PowerShell, na raiz) | PASS, saída 0: `Test Files 28 passed (28)`, `Tests 270 passed (270)` | Confere com o resumo da Fase H. |
| `npm run verify` | PASS, saída 0: 270 testes; cobertura `Lines 99.11% (780/787)`, `Branches 96.26%`; construção `built in 588ms`; `check:build: sem referências externas; política de conteúdo presente e com a API.`; `found 0 vulnerabilities` | Piso de 80% de linhas atendido; os números do resumo se confirmam. |
| Conta de contraste (WCAG) sobre `#f8f9fa` | `#b02a37` = 6,163:1; `#dc3545` = 4,295:1 | Os valores declarados antes e depois se confirmam. |
| Busca no CSS construído (`dist/assets`) | `.invalid-feedback` usa `var(--bs-form-invalid-color)`; o `:root` do tema está no arquivo gerado, com `--bs-danger:#b02a37` | A troca atinge o elemento usado por `CampoDeFormulario` (`Form.Control.Feedback type="invalid"`). |

### Summary

Não consegui refutar a Fase H. A correção atinge o texto de erro e a borda do campo, e pela leitura do leitor de CSS do teste, retirar a troca do texto faz o caso novo falhar. Os dois comandos passam. A lista de arquivos com só `src/main.test.jsx` e `src/shared/theme.css` é adequada, porque a etapa foi reaberta por salto a partir do Build and Test. Resta uma imprecisão nas instruções de teste, que não bloqueia.

Ficam fora do que foi conferido aqui: a medição do contraste no navegador com esta correção (o próprio resumo diz que cabe ao Build and Test) e a retirada só da troca da borda, que o teste não acusa (a borda não é texto).
