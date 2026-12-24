# Critérios de Qualidade

Base: `build-and-test-summary.md`, `test-results.md`, `code-summary.md` e `team.md` (Testing Posture, Code Style, Deployment).

## O que precisa passar

Os seis passos de `npm run verify`, nesta ordem. O primeiro que falha interrompe os seguintes.

| Passo | Comando | Limite | Alvo |
|---|---|---|---|
| Estilo | `npm run lint` | nenhum erro; HTML bruto proibido | NFR7.3, NFR5.6 |
| Formatação | `npm run format:check` | nenhum arquivo fora do padrão | NFR7.3 |
| Testes e cobertura | `npm run test:coverage` | nenhuma falha; pelo menos 80% de linhas no projeto | NFR7.1, NFR7.2 |
| Construção | `npm run build` | termina sem erro | NFR2.1 |
| Conferência da construção | `npm run check:build` | nenhuma referência externa; política de conteúdo presente | NFR5.7 |
| Dependências | `npm run audit` | nenhuma vulnerabilidade alta ou crítica | NFR5.8 |

São os mesmos comandos registrados em Build and Test. O contraste das cores do tema (NFR4.1) está entre os testes.

## Onde cada falha bloqueia

| Onde | Efeito de uma falha | Dá para contornar? |
|---|---|---|
| Gancho `pre-push`, na sua máquina | o envio é recusado | sim, com `git push --no-verify` |
| GitHub Actions | marca o commit com falha; o GitHub avisa conforme as suas notificações | não bloqueia: o commit já está em `master` |
| Vercel, `verify` | o site não é publicado; fica no ar a versão anterior | só mudando o `vercel.json` |
| Vercel, `build:publish` | o mesmo, também quando `VITE_API_URL` falta ou não é `https://` | não |

Não há aprovação manual nem revisão por terceiros, como definido em `team.md`.

## O que continua à mão

| Conferência | Quando |
|---|---|
| Percurso com a API real, incluindo CORS (AC1.1.5, FR7.2, FR7.3) | antes de publicar |
| Permissão de uso do texto bíblico (`nvi.json`) | antes de publicar |
| Firefox (NFR2.1) | antes de publicar |
| Publicação automática e recarga de rota interna (NFR8, NFR8.1) | na primeira publicação |
| Lighthouse e contraste das telas com erro, em navegador | ao mudar cores ou telas |

## Regra

Nenhum limite é reduzido para fazer um passo passar. Se um passo falhar, corrige-se a causa.
