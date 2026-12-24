## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T00:49:54Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | build/publish-guard.js > resolveBuildApiUrl (`apiUrl.startsWith('https://')`) | A verificação de https distingue maiúsculas de minúsculas: `HTTPS://api.exemplo.com` seria recusada na publicação, embora seja um endereço https válido. Falha para o lado seguro (recusa), mas a mensagem de erro confunde quem escreveu o esquema em maiúsculas. | Comparar o protocolo por `new URL(apiUrl).protocol === 'https:'` (ou converter para minúsculas) e acrescentar um teste. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > linha NFR5.1 ("ao falhar o login, o campo de senha é limpo") e src/account/Entrar.jsx > send() | O desenho diz que a senha é limpa em qualquer falha de login, mas o código só a limpa em `bad-credentials`. Em `unavailable` e `unexpected` a senha continua no estado da tela para o "Tentar de novo" reenviar os mesmos dados, como pede a F3 passo 4 do functional-spec. O código segue a F3, e o texto do NFR5.1 fica mais amplo do que o comportamento. Não há vazamento: a senha fica só em memória da tela. | Ajustar o texto do NFR5.1 em security-design.md para "ao receber credenciais incorretas" e registrar que, em falha de rede ou de servidor, a senha fica em memória até o reenvio ou a saída da tela. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/unit-test-instructions.md > comando `npx vitest run src build` | Rodando no Git Bash depois de um `cd` (o diretório de trabalho passa para a forma `/c/Users/...`), as 10 suítes falham com "Vitest failed to find the runner" em `src/test/setup.js:7`. O mesmo comando passa (10 arquivos, 87 testes) no PowerShell e na primeira execução a partir do diretório original. Em Windows, quem seguir as instruções por esse caminho pode ver uma falha que não vem do código. | Acrescentar às instruções uma nota: no Windows, rodar os testes no PowerShell ou no terminal aberto na raiz do projeto, sem trocar o formato do diretório. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/code-generation/code-summary.md > "Testes" e "Verificações ainda por fazer à mão" | A cobertura de 98,68% é real, mas a política de conteúdo com `style-src 'self'` e o React Bootstrap só foi conferida em arquivo (a tag existe no `dist/index.html` e o `check:build` passa). Nenhum teste automático carrega a página sob a CSP. O próprio resumo lista a verificação no navegador como pendente. | Manter a verificação manual (console sem violação de CSP, em Chrome, Edge e Firefox) como condição do ponto de verificação de ponta a ponta, antes de aprovar a fatia como esqueleto verificado. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run src build` (PowerShell) | PASS: 10 arquivos, 87 testes passando | Confere com o declarado. No Git Bash com o diretório trocado houve falha de ambiente (ver o terceiro Minor), não de código. |
| `npx vitest run src build --coverage` | PASS: linhas 98,68% (451/457), instruções 97,65%, ramos 91,88%, funções 98,34%; o piso de 80% de linhas está configurado em vite.config.js | O piso é real: `thresholds: { lines: 80 }`, `include` cobre `src/**` e `build/**`, e `exclude` tira só os testes e `src/test/**`. A tabela omite arquivos com 100%, o que é o padrão da ferramenta. |
| `npm run build` e `npm run check:build` | PASS: "sem referências externas; política de conteúdo presente e com a API" | O `dist/index.html` traz a meta CSP com `connect-src 'self' http://localhost:3000`, no `head-prepend`. Confere com infrastructure-specification.md. |
| `vite build --mode publish` sem `VITE_API_URL`, e com `http://x.com` | Os dois falham antes de gerar arquivos | Confirma NFR5.5 e NFR6.1: a guarda roda na configuração do Vite. |

### Summary

Li o código e não só o resumo. Os AC1.1.1 a AC1.4.4 e os NFR1.x a NFR5.x marcados OK têm implementação ou teste no alvo indicado, e AC1.1.5 como N/A tem motivo registrado (CORS na API). O desenho de segurança está implementado:

- **Senha (NFR5.1):** o corpo de `POST /register` é descartado (`discardBody`), e a senha é limpa em `bad-credentials`.
- **Token (NFR5.3):** o cabeçalho de autorização só sai para a origem configurada (`buildUrl` recusa outras origens e URLs começando em `//`).
- **Sessão (NFR5.4):** o comparar-e-limpar por geração está no SessionStore e no ApiClient, e as chamadas protegidas pendentes são abortadas ao fim da sessão.
- **Navegação (F5, F6):** `returnTo` aceita só rotas internas.
- **Publicação:** a construção de publicação recusa endereço faltando ou não https, e o ApiClient recusa http em página https.
- **HTML bruto (NFR5.6):** o ESLint proíbe `dangerouslySetInnerHTML`.

O mapeamento de resultados do ApiClient e os fluxos F1 a F7 seguem o functional-spec, os testes não são vacuosos, e o source-manifest lista os arquivos de aplicação. Os desvios do code-summary são honestos e aceitáveis. Restam só quatro pontos Minor, nenhum bloqueante.
