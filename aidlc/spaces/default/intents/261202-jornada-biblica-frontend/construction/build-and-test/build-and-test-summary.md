# Resumo de Construção e Testes

Base: `code-summary.md`, `unit-test-instructions.md` e `code-generation-plan.md` de u1-conta, u2-biblia, u3-quiz e u4-extras. Detalhes em `test-results.md`.

## Situação

**O código está pronto; a publicação não foi verificada.** A construção e os 270 testes passam, com 99,11% das linhas cobertas, e o contraste agora atende NFR4.1 em todas as telas medidas. Faltam três alvos que dependem do que não existe aqui: o site publicado (NFR8, NFR8.1) e o Firefox e as versões anteriores dos navegadores (NFR2.1).

| Pergunta | Resposta |
|---|---|
| Constrói? | Sim |
| Os testes passam? | Sim, 270 de 270 |
| Pronto para publicar? | Ainda não: falta conferir com a API real |

Pré-requisitos: Node.js 24, npm 11, `npm ci`. Ver `build-instructions.md`.

## Tipos de teste

| Tipo | Onde roda | Situação |
|---|---|---|
| Unidade e integração | `jsdom` e Node (Vitest, MSW) | 270 testes, todos passam |
| Percurso no navegador | Chrome 159 e Edge 159, API simulada | 58 de 58 verificações em cada um; percurso só pelo teclado também passou |
| Acessibilidade | axe-core em Chrome e Edge; Lighthouse em Chrome | sem falha no axe-core em 14 estados de tela; Lighthouse 100 em 6 telas |
| Segurança | ESLint, auditoria, testes e navegador | passou |
| Carga | nenhum | sem requisito de origem |

## Cobertura esperada

Piso de 80% de linhas para o projeto inteiro; nenhum piso próprio por parte. Obtido: 99,11%.

## Target Verification Matrix

"Testes" é a execução de `npx vitest run src build --coverage` (`jsdom` e Node). "Navegador" é o roteiro em Chrome 159 e Edge 159 com API simulada. As duas execuções estão em `test-results.md`. A fonte de cada alvo é o documento de `nfr-requirements` da parte citada: `performance-requirements.md` (NFR1 a NFR4), `security-requirements.md` (NFR5) e `tech-stack-decisions.md` (NFR6 a NFR8). Os documentos de `nfr-design` repetem os mesmos valores.

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1.1 | u1, u2, u3, u4 | carregando depois de 1 s | aparece no lugar da chamada | Testes, relógio simulado | build-and-test | Met |
| NFR1.2 | u1, u2, u3, u4 | aviso de demora aos 5 s | aparece | Testes, relógio simulado | build-and-test | Met |
| NFR1.3 | u1, u2, u3, u4 | cancelar aos 60 s; "Tentar de novo" (o cartão do versículo some) | conforme | Testes, relógio simulado | build-and-test | Met |
| NFR1.4 | u1, u3 | um envio por clique | uma chamada | Testes; Navegador (3 envios em 3 respostas) | build-and-test | Met |
| NFR1.4 | u2, u3, u4 | resposta atrasada ignorada; página inicial não espera o versículo | conforme | Testes | build-and-test | Met |
| NFR1.5 | u2 | 176 versículos sem paginação | 176 mostrados | Testes; Navegador | build-and-test | Met |
| NFR2.1 | u1, u2, u3, u4 | duas últimas versões de Chrome, Edge e Firefox | percurso passou em Chrome 159 e Edge 159; Firefox e as versões anteriores não rodaram | Navegador | nenhuma | Unverified |
| NFR3.1 | u1, u2, u3, u4 | sem rolagem horizontal a partir de 1024 px | nenhuma em 1024 e 1440 px | Navegador, 9 telas | build-and-test | Met |
| NFR3.2 | u1, u2, u3 | até 1140 px, centralizado, em 1440 px | 1140 px, margens iguais | Navegador | build-and-test | Met |
| NFR4.1 | u1, u2, u3, u4 | contraste de pelo menos 4,5:1 | 4,82:1 ou mais; mensagens de erro de Criar conta e Entrar em 5,53:1 ou mais | Navegador, 9 telas e 16 estados de erro e aviso; axe-core | build-and-test | Met |
| NFR4.2 | u3 | rodada só pelo teclado, foco visível e nos lugares certos | conforme | Testes (destinos do foco); Navegador (3 perguntas) | build-and-test | Met |
| NFR4.2 | u1, u2, u4 | menu, formulários, Bíblia e perfil só pelo teclado | percurso completo só pelo teclado, com foco visível em todas as paradas | Testes; Navegador (Chrome e Edge) | build-and-test | Met |
| NFR4.3 | u1, u2, u3, u4 | nomes e rótulos; auditoria sem falha de rótulo | nenhuma falha de rótulo | Testes por papel e nome; axe-core (Chrome e Edge); Lighthouse (Chrome) | build-and-test | Met |
| NFR4.4 | u1, u2, u3 | pt-BR e "Pular para o conteúdo" | presentes; primeiro Tab mostra o link | Testes; Navegador | build-and-test | Met |
| NFR5.1 | u1, u2, u3, u4 | senha e dados pessoais nunca guardados; `no-store` com login | só o token guardado | Testes; Navegador | build-and-test | Met |
| NFR5.2 | u1, u3, u4 | token é o único dado guardado, só pelo SessionStore | conforme | Testes; Navegador | build-and-test | Met |
| NFR5.3 | u1, u2, u3, u4 | token só para a API; Bíblia e versículo sem token | conforme | Testes; Navegador | build-and-test | Met |
| NFR5.4 | u1, u3, u4 | token recusado encerra a sessão e volta à tela depois do login | conforme | Testes; Navegador | build-and-test | Met |
| NFR5.5 | u1, u2, u3, u4 | publicação só com HTTPS | `build:publish` falha com `http` | Testes; comando | build-and-test | Met |
| NFR5.6 | u1, u2, u3, u4 | conteúdo da API só como texto | marcação aparece literal; HTML bruto barrado | Testes; ESLint | build-and-test | Met |
| NFR5.7 | u1, u2, u3, u4 | nenhum recurso externo | nenhum; política sem violação | `check:build`; Navegador | build-and-test | Met |
| NFR5.8 | u1, u2, u3, u4 | travamento versionável; nenhuma vulnerabilidade alta ou crítica | 0 vulnerabilidades | `npm audit`; `npm ci --dry-run` | build-and-test | Met |
| NFR5.9 | u2, u3, u4 | endereço, envio e campos do perfil validados | conforme | Testes | build-and-test | Met |
| NFR5.10 | u3 | no máximo um envio por clique | 3 envios em 3 respostas | Testes; Navegador | build-and-test | Met |
| NFR6.1 | u1, u2, u3, u4 | endereço por `VITE_API_URL`; falha clara se faltar | conforme | Testes; comando | build-and-test | Met |
| NFR6.2 | u1 | exemplo versionável, arquivo real ignorado | `.env.example` presente; `.env.local` ignorado | `git check-ignore` | build-and-test | Met |
| NFR7.1 | u1, u2, u3, u4 | cada fluxo com teste automático | 270 testes passam | Testes | build-and-test | Met |
| NFR7.2 | contrato de testes das 4 partes | pelo menos 80% de linhas no projeto | 99,11% | Testes com cobertura | build-and-test | Met |
| NFR7.3 | u1, u2, u3, u4 | falha de estilo bloqueia | erro proposital: saída 1 | ESLint | build-and-test | Met |
| NFR7.4 | u1 | comando único `verify` | passa, saída 0 | `npm run verify` | build-and-test | Met |
| NFR8 | `requirements` | publicar a cada integração em `master` | site ainda não publicado | nenhuma | nenhuma | Unverified |
| NFR8.1 | u2, u3, u4 | recarregar rota interna no site publicado | local passa com as regras do `vercel.json`; publicado não existe | Navegador (local) | nenhuma | Unverified |
| CI-1 | contrato de testes das 4 partes | testes em CI antes de integrar | N/A | CI Pipeline, mais adiante neste plano, configura a CI para rodar estes testes antes de integrar | ci-pipeline | N/A |

## Pendências

- Corrigir o texto das instruções de teste de u1-conta: o comando dela roda o projeto inteiro, não só a parte (achado menor da revisão).
- Conferir com a API real: CORS (AC1.1.5), alternativa certa (FR7.2) e só perguntas novas (FR7.3, AC3.3.1).
- Rodar o percurso em Firefox.
- Publicar o site para conferir NFR8 e NFR8.1; o plano não tem etapa de publicação.
- Confirmar a permissão de uso do texto bíblico (`nvi.json`) antes de publicar.
- Três itens (NFR6, NFR7 e NFR8) sem linha na rastreabilidade: ver `cross-unit-traceability.md`.
