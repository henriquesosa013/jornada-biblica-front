# Resumo da Geração de Código — u3-quiz

## O que foi feito

O quiz para quem está logada (T6 e T7) está pronto e substitui a tela provisória: rodada de até 3 perguntas, uma por vez, "Certo!" ou "Errado." com a alternativa certa na hora, resultado da rodada com a pontuação total, "Jogar de novo", sem perguntas novas e as falhas com "Tentar de novo". A rota `/quiz` e o menu não mudaram. Nenhuma dependência nova, nenhuma mudança em `package.json`, no arquivo de travamento, no Vite, no Vitest, no ESLint, no `vercel.json` nem no `.gitignore`. O ApiClient e os componentes compartilhados não mudaram. Nada novo no armazenamento do navegador.

## Arquivos

Criados em `src/quiz/`:

| Arquivo | Papel |
|---|---|
| `quizApi.js` | três chamadas com token, validação do formato, repetidas e limite de 3 |
| `rodada.js` | redutor puro da rodada e contagem "X de N" |
| `QuizArea.jsx` | título "Quiz", `tela-quiz`, carregar, envio único com trava, destinos de foco, fases |
| `PerguntaAtual.jsx` | posição, progresso, alternativas, botão de ação, demora e erro do envio |
| `CaixaDeResultado.jsx` | retorno da resposta (região de status focável) |
| `ResultadoDaRodada.jsx` | acertos, fora da conta, linha da pontuação, "Jogar de novo" e "Voltar ao início" |
| `quiz.css` | cartão central de 720 px, cores sólidas dos estados, contorno de foco |
| `quizApi.test.js`, `rodada.test.js`, `PerguntaAtual.test.jsx`, `QuizArea.test.jsx`, `ResultadoDaRodada.test.jsx`, `quiz.integration.test.jsx` | testes |

Modificados: `src/app/areas.js` (Quiz usa `QuizArea`), `src/test/server.js` (respostas padrão do MSW para as três rotas, com `QUIZ_QUESTIONS`, `QUIZ_ANSWER` e `USER_PROFILE` exportados), `src/app/AppShell.test.jsx` e `src/app/flows.integration.test.jsx` (esperam a rodada carregar; login, sessão e rota continuam verificados). Removido: `src/quiz/QuizProvisorio.jsx`.

## Decisões principais

- **Envio único**: trava por referência no manipulador do clique, desligada em `finally`; o `POST` nunca sai de um efeito. Um teste dá dois cliques antes de a tela redesenhar; sem a trava ele falha com 2 `POST`.
- **Resposta atrasada**: cada ação de chamada leva o número da rodada e a posição; o efeito de carregar tem limpeza.
- **Alternativa certa**: o adaptador só a aceita se for um índice que existe. Para isso, `enviarResposta` recebe nas opções o número de alternativas da pergunta.
- **Foco**: o manipulador ou o retorno da chamada anota o destino e um efeito o aplica depois de desenhar. Abrir a tela não move o foco.
- **"Já respondida"**: a caixa usa `#212529` sobre `#e2e3e5` (cerca de 12:1) com o ícone "ℹ"; o desenho não definia cores para essa variante.
- **Nenhuma pergunta contada**: aparecem a frase própria e também a nota de fora da conta.
- **Erro de código numa chamada**: vira o erro comum com "Tentar de novo"; no envio, também é registrado em `console.error` (só o objeto do erro, sem dados da rodada).

## Testes

Estratégia Standard, test-after (cada camada implementada, depois testada).

| Arquivo | Testes |
|---|---|
| `quizApi.test.js` | 8 |
| `rodada.test.js` | 8 |
| `PerguntaAtual.test.jsx` | 9 |
| `QuizArea.test.jsx` | 8 |
| `ResultadoDaRodada.test.jsx` | 7 |
| `quiz.integration.test.jsx` | 11 (inclui 6 casos de token recusado: três chamadas, com 401 e com "erro no token") |

São 51 testes novos; o plano previa cerca de 46.

Resultados:

- Antes das mudanças: `npx vitest run src/quiz src/app`, 2 arquivos, 14 testes, todos passam.
- Depois: `npx vitest run src/quiz src/app`, 8 arquivos, 65 testes, todos passam.
- `npm run verify`: lint, formatação, testes com cobertura (22 arquivos, 212 testes, todos passam), construção, `check:build` e `npm audit` (0 vulnerabilidades; a auditoria usou a rede) passaram. Cobertura de linhas do projeto: 99,17% (piso de 80% intocado); `src/quiz`: 100% das linhas e 98,59% dos ramos.

## Testes não executados e verificação manual (ponto de verificação)

- As três rotas de verdade com a API local ligada: CORS com `Authorization`, `correctAnswer` (FR7.2) e só perguntas novas (FR7.3, AC3.3.1).
- Chrome, Edge e Firefox (NFR2.1), 1024 px e 1440 px sem rolagem horizontal (NFR3.1, NFR3.2).
- Lighthouse, leitor de tela e olhada nos botões desativados e nas caixas (NFR4.1 a NFR4.3).
- Percurso só com o teclado no navegador de verdade (NFR4.2); o teste automático usa o `jsdom`.
- Política de conteúdo no navegador contra o resultado da construção.
- Recarregar `/quiz` depois de publicar (NFR8.1).

## Ajustes depois da revisão

- `quizApi.js` passa a recusar alternativa com texto vazio (opção sem rótulo).
- A mensagem "sem perguntas novas" fica numa região sempre presente, para o leitor de tela anunciá-la depois de "Jogar de novo" ou "Tentar de novo".
- `src/quiz/guardas.test.jsx` (5 testes): resposta de chamada substituída e `session-expired` na área. Conferido: os 5 falham quando as proteções são retiradas.
- `vite.config.js`: `testTimeout` de 15 s, porque os testes que montam o site inteiro passavam dos 5 s padrão com a máquina carregada. Muda a configuração do Vitest, o que o plano não previa.
- `npm run verify` depois dos ajustes: 23 arquivos, 217 testes, todos passam; cobertura de linhas 99,17%; `check:build` ok; auditoria com 0 vulnerabilidades.
