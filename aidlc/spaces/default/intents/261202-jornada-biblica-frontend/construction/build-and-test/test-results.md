# Resultados de Construção e Testes

Base: `code-summary.md`, `unit-test-instructions.md` e o contrato de testes do `code-generation-plan.md` de u1-conta, u2-biblia, u3-quiz e u4-extras. Rodada de 2026-12-23, Windows 11, Node.js 24.18.0, npm 11.16.0.

**Veredito da rodada: falhou, só por falta do site publicado.** Todos os comandos e todas as medições no navegador passaram, inclusive o contraste (NFR4.1). A publicação automática (NFR8, NFR8.1) não pôde ser verificada, e o plano não tem etapa que publique o site. Ver "Falhas".

## Construção

| Comando | Saída | Resultado |
|---|---|---|
| `npm run verify` | 0 | ESLint, Prettier, testes com cobertura, construção local, `check:build` e auditoria passaram |
| `npm run build` (dentro do `verify`) | 0 | 368 módulos; JavaScript 341,95 kB (107,34 kB compactado), CSS 231,95 kB (32,03 kB compactado) |
| `npm run check:build` (dentro do `verify`) | 0 | sem referências externas; política de conteúdo presente e com a API |
| `npm audit --audit-level=high` (dentro do `verify`) | 0 | 0 vulnerabilidades |
| `npm ci --dry-run` | 0 | arquivo de travamento e `package.json` de acordo |

## Testes automáticos (Vitest, `jsdom` e Node)

| Comando | Arquivos | Testes | Falhas | Pulados | Saída |
|---|---|---|---|---|---|
| `npx vitest run src build --coverage` (projeto inteiro) | 28 | 270 | 0 | 0 | 0 |
| `npx vitest run src build` (u1-conta) | 28 | 270 | 0 | 0 | 0 |
| `npx vitest run src/bible src/app` (u2-biblia) | 11 | 112 | 0 | 0 | 0 |
| `npx vitest run src/quiz src/app` (u3-quiz) | 10 | 77 | 0 | 0 | 0 |
| `npx vitest run src/bible src/account src/app src/shared` (u4-extras) | 19 | 190 | 0 | 0 | 0 |
| `npx vitest run integration src/bible/BibleArea.test.jsx src/app/AppShell.test.jsx` (integração) | 5 | 46 | 0 | 0 | 0 |

Os comandos por parte e o de integração repetem testes do projeto inteiro: o total é 270, não a soma das linhas. O comando de u1-conta hoje roda o projeto todo, embora as instruções dela digam que roda só a parte. Rodaram dois a dois, com `--maxWorkers=5` para não sobrecarregar a máquina. Estes testes rodam em `jsdom` ou Node; são prova de unidade e de integração, não de navegador.

## Cobertura (projeto inteiro, V8)

| Medida | Valor | Piso |
|---|---|---|
| Linhas | 99,11% (780 de 787) | 80% |
| Instruções | 98,59% | sem piso |
| Ramos | 96,26% | sem piso |
| Funções | 98,39% | sem piso |

## Falhas propositais

| Caso | Esperado | Obtido |
|---|---|---|
| Código com variável sem uso e `dangerouslySetInnerHTML` no ESLint | falha | falhou com 3 erros, saída 1 |
| `npm run build:publish` sem `VITE_API_URL` | falha clara | "VITE_API_URL não foi definida" |
| `npm run build:publish` com endereço `http` | falha clara | "VITE_API_URL precisa começar com https:// na publicação" |

## Navegador de verdade

Roteiros automáticos contra o `dist` construído, em Chrome 159.0.8154.113 e Edge 159.0.4402.72 (sem janela). O site foi servido com as regras do `vercel.json`, e a API foi **simulada** em outra origem, com CORS. Os roteiros são scripts de apoio, fora do repositório.

| Roteiro | Onde | Resultado |
|---|---|---|
| Percurso completo: cadastro, entrada, Bíblia, quiz, perfil, token recusado, 1024 e 1440 px, política de conteúdo e contraste em 9 telas | Chrome e Edge | 58 de 58 em cada um; menor contraste 5,53:1 |
| Só com o teclado: menu, Criar conta, Entrar, Bíblia, perfil (com "Tentar de novo"), rodada do quiz e Sair; foco visível em todas as paradas de Tab | Chrome e Edge | passou |
| Auditoria axe-core 4.14.1 em 14 estados de tela | Chrome e Edge | nenhuma falha, inclusive em "Criar conta" com erros |
| Lighthouse 13.9.1, categoria Acessibilidade, em `/`, `/criar-conta`, `/entrar`, `/biblia/Salmos/119`, `/quiz` e `/perfil` | Chrome | nota 100 nas 6; nenhuma falha de rótulo |
| Contraste em 16 telas de erro, aviso, vazio e espera | Chrome e Edge | 16 de 16 em cada um; menor contraste 4,82:1 |

O Lighthouse abre as telas sem erro preenchido; o contraste com erro vem do axe-core e da medição nas 16 telas.

Não foram testados: Firefox (não está instalado), a API real, leitor de tela e o site publicado.

## Falhas

### Publicação automática não verificada (NFR8, NFR8.1)

O site ainda não foi publicado. Sem ele, não dá para conferir se cada integração em `master` publica nem se recarregar uma rota interna funciona no endereço público. Localmente, as regras do `vercel.json` funcionam. A causa não está no código, e as etapas de publicação estão fora deste plano: não há correção a fazer aqui. A saída é publicar o site e conferir os dois itens.

**Decisão (2026-12-23):** a pessoa aceitou esta pendência (Accept failure). NFR8 e NFR8.1 continuam `Unverified` até o site ser publicado.

### Navegadores não testados (NFR2.1)

O percurso passou em Chrome 159 e Edge 159. Firefox e as versões anteriores não rodaram.

### Já corrigidas

- Mensagens de erro dos campos em Criar conta e Entrar: de 4,30:1 para 6,16:1.
- Itens do menu (3,03:1) e botão "Mostrar" (4,45:1), da rodada de 2026-12-20: 5,53:1 ou mais.

## Target Verification Matrix

A matriz completa está em `build-and-test-summary.md`. Resumo desta rodada: nenhum `Not Met`; `Unverified` em NFR2.1, NFR8 e NFR8.1; os demais `Met`, menos CI-1, que é da etapa seguinte.

## Loop-Back Log

### Loop-back 1 — 2026-12-20T17:32:03Z

- **Diagnosis**: os itens do menu (3,03:1) e o botão "Mostrar" (4,45:1) ficam abaixo do contraste de 4,5:1 exigido por NFR4.1, medidos em Chrome e Edge. A rastreabilidade de u1-conta também aponta AC1.3.3 para `src/quiz/QuizProvisorio.jsx`, arquivo removido de propósito pela u3-quiz.
- **Root-cause stage**: code-generation, só na parte u1-conta.
- **Planned fix**: em `src/shared/theme.css`, itens do menu com branco a 90% (5,53:1) e branco puro com o mouse em cima (6,44:1), e `.btn-outline-secondary` com `#5c636a` (5,78:1 no texto; 6,09:1 com fundo cheio e texto branco); um teste novo em `src/main.test.jsx` que calcula esses contrastes a partir do tema; em `traceability.json` de u1-conta, AC1.3.3 passa a apontar para `src/quiz/QuizArea.jsx`.
- **Estimated impact**: esforço baixo (cerca de 15 linhas de CSS e um teste); custo financeiro zero; risco baixo, só visual (menu e botão "Mostrar" um pouco mais fortes), sem dependência nova nem mudança de comportamento.

### Loop-back 2 — 2026-12-23T22:07:38Z

- **Diagnosis**: as mensagens de erro dos campos em Criar conta e Entrar usam `#dc3545` sobre `#f8f9fa`, com 4,30:1, abaixo do contraste de 4,5:1 exigido por NFR4.1; achado pela auditoria axe-core em Chrome e Edge e confirmado por medição própria no Chrome. Outras 14 telas de erro, aviso, vazio e espera foram medidas e passam.
- **Root-cause stage**: code-generation, só na parte u1-conta.
- **Planned fix**: em `src/shared/theme.css`, no `:root`, `--bs-form-invalid-color` e `--bs-form-invalid-border-color` com `#b02a37`, o vermelho que o tema já usa em `--bs-danger` (6,16:1 sobre o fundo da página); em `src/main.test.jsx`, mais um caso na tabela de contraste para a mensagem de erro do campo.
- **Estimated impact**: esforço baixo (2 linhas de CSS e um caso de teste); custo financeiro zero; risco baixo, só visual (vermelho dos erros um pouco mais escuro), sem dependência nova nem mudança de comportamento.
