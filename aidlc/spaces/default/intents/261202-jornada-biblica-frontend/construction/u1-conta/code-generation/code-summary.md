# Resumo do Código — u1-conta

Primeira fatia do site (React + Vite, JavaScript): abrir o site, criar conta, entrar, sair, menu e telas provisórias de Bíblia e Quiz, mais a base compartilhada (ApiClient, SessionStore, blocos de tela) e o comando único `verify`. O código de aplicação está na raiz do repositório.

## Como rodar

Pré-requisitos: Node.js 24 e npm 11.

| Para quê | Comando |
|---|---|
| Instalar a partir do arquivo de travamento | `npm ci` (ou `npm install` na primeira vez) |
| Desenvolvimento (localhost:5173) | `cp .env.example .env.local` e depois `npm run dev`. Sem `VITE_API_URL`, o modo local usa `http://localhost:3000` |
| Testes desta parte | `npx vitest run src build` (ou `npm test`) |
| Testes com cobertura (piso de 80% de linhas) | `npx vitest run src build --coverage` (ou `npm run test:coverage`) |
| Verificação completa (a mesma do gancho de pré-envio) | `npm run verify`: ESLint, Prettier, testes com cobertura, construção local, `check:build` e `npm audit --audit-level=high` (a auditoria precisa de rede) |
| Construção local | `npm run build` (modo `localbuild`, aceita `http://localhost`) |
| Construção de publicação | `VITE_API_URL=https://... npm run build:publish`; falha antes de gerar arquivos se a variável faltar ou não começar com `https://` |
| Ativar o gancho de pré-envio | `git config core.hooksPath .githooks` (já feito neste repositório); em Linux e macOS, `chmod +x .githooks/pre-push` |

Pré-requisitos fora deste repositório (não resolvidos aqui, ver `infrastructure-specification.md` e `cicd-pipeline.md`):

- CORS na API: liberar `http://localhost:5173` e, depois, a origem publicada, com os cabeçalhos `Authorization` e `Content-Type`. Sem isso o navegador bloqueia as chamadas (AC1.1.5), e a tela mostra "Não foi possível falar com o servidor.".
- API publicada em `https` e repositório em um serviço de Git que a Vercel leia.
- Projeto Vercel: framework Vite, instalação `npm ci`, construção `npm run build:publish`, saída `dist`, ramo de produção `master`, variável `VITE_API_URL` só em produção, "Ignored Build Step" `test "$VERCEL_GIT_COMMIT_REF" != "master"`.

## Arquivos

Configuração e construção (raiz): `package.json`, `package-lock.json`, `index.html`, `vite.config.js` (plugin do React, alvo de navegadores, plugin da política de conteúdo, bloco de testes e cobertura), `eslint.config.js`, `.prettierrc`, `.prettierignore`, `.env.example`, `vercel.json`, `.githooks/pre-push`, e quatro linhas novas em `.gitignore`. `build/`: `csp-plugin.js`, `publish-guard.js`, `check-build.js` e `build.test.js`.

Aplicação (`src/`):

| Pasta | Arquivos |
|---|---|
| `shared/` | `config.js`, `sessionStore.js`, `apiClient.js`, `services.jsx` (contexto dos serviços), `theme.css` |
| `shared/ui/` | `CampoDeFormulario.jsx`, `AvisoNaTela.jsx`, `EstadoDaChamada.jsx`, `ErrorBoundary.jsx` |
| `app/` | `AppShell.jsx`, `NavBar.jsx`, `ProtectedRoute.jsx` (guarda e `GuestOnly`), `Home.jsx`, `areas.js`, `returnTo.js` |
| `account/` | `CriarConta.jsx`, `Entrar.jsx`, `validation.js` |
| `bible/`, `quiz/` | `BibliaProvisoria.jsx`, `QuizProvisorio.jsx` |
| raiz de `src/` | `main.jsx` |
| `test/` | `setup.js` (jest-dom, MSW, limpeza), `server.js`, `renderApp.jsx` |

## Decisões de implementação

- **Resultado das chamadas**: o ApiClient devolve sempre `{ok:true, data}` ou `{ok:false, kind}` e nunca lança por causa de uma resposta da API. O mapeamento por rota segue o `functional-spec`. O corpo de `POST /register` é descartado. A origem final precisa ser a configurada (senão a chamada nem sai) e `http` é recusado em página `https`.
- **Fim de sessão (NFR5.4)**: o SessionStore soma uma geração a cada `start` e a cada `end`; o ApiClient anota a geração ao sair e pede `end('rejected-token', geração)`, que só vale se a geração ainda for a atual. Ao terminar a sessão, as chamadas protegidas pendentes são abortadas.
- **Máquina de estados da sessão**: o AppShell assina o SessionStore. Em `rejected-token` grava a rota atual em `returnTo` e leva a Entrar com o aviso de acesso expirado (por estado da rota, só nessa passagem); em `logout` leva à página inicial com `replace`. `ProtectedRoute` e `GuestOnly` decidem na abertura da tela, para não competirem com essas transições nem com o próprio login. O aviso de acesso expirado nunca aparece depois de "Sair" nem na guarda de F5.
- **Formulários**: validação ao sair do campo e ao enviar; foco inicial no primeiro campo e, com erro, no primeiro campo inválido; o botão fica desativado com indicador desde o clique e há proteção na ação (`useRef`) contra envio duplo; "Tentar de novo" reenvia os mesmos dados; em `bad-credentials` o e-mail é mantido e a senha limpa.
- **Política de conteúdo**: gerada só na construção, a partir da mesma `VITE_API_URL`. O Vite escreve as aspas simples como `&#39;`; o `check:build` decodifica antes de conferir o `connect-src`.
- **Segurança de conteúdo (NFR5.6)**: nenhum HTML bruto; a regra `react/no-danger` e uma regra `no-restricted-syntax` sobre `dangerouslySetInnerHTML` quebram o `lint`.

## Testes

Resultado: 10 arquivos, 87 testes, todos passando. Cobertura de linhas: 98,68% (piso de 80% configurado em `vite.config.js`, sem exclusão de arquivos além dos próprios testes e de `src/test/`). O número de testes passa dos cerca de 55 previstos porque a tabela de mapeamento de resultados do ApiClient roda uma linha por caso (`it.each`).

| Componente | Arquivo | Testes |
|---|---|---|
| Configuração | `src/shared/config.test.js` | 5 |
| SessionStore | `src/shared/sessionStore.test.js` | 7 |
| ApiClient (mapeamento, tempos, origem, fim de sessão) | `src/shared/apiClient.test.js` | 24 |
| Validação e `returnTo` | `src/account/validation.test.js` | 5 |
| SharedUi | `src/shared/ui/ui.test.jsx` | 10 |
| AppShell, menu e guarda | `src/app/AppShell.test.jsx` | 8 |
| Cadastro e entrada | `src/account/Account.test.jsx` | 11 |
| Integração dos fluxos | `src/app/flows.integration.test.jsx` | 3 |
| `main.jsx` e tema | `src/main.test.jsx` | 4 |
| Verificação de construção | `build/build.test.js` | 10 |

Testes escritos mas não executados nesta etapa: nenhum. Verificações que os testes automáticos não cobrem (conforme `unit-test-instructions.md`), ainda por fazer à mão no ponto de verificação: chamada real do navegador à API com CORS, Chrome, Edge e Firefox, largura de 1024 px, Lighthouse (contraste e acessibilidade), console sem violação da política de conteúdo (inclusive `style-src 'self'` com o React Bootstrap, que a especificação de infraestrutura deixou em aberto) e o roteiro pós-publicação.

## Correção do contraste (Fase G, 2026-12-20)

Volta do Build and Test: itens do menu e botão "Mostrar" estavam abaixo de 4,5:1 (NFR4.1). Os números da seção "Testes" acima são os da primeira entrega, e os desta seção são os de 2026-12-20; os atuais estão na seção da Fase H.

| Arquivo | Mudança |
|---|---|
| `src/shared/theme.css` | troca as cores em `.navbar[data-bs-theme='dark']` (vale também para "Sair") e em `.btn-outline-secondary` |
| `src/main.test.jsx` | 9 testes novos de contraste |
| `traceability.json` | AC1.3.3 aponta para `src/quiz/QuizArea.jsx` |

| Texto | Antes | Depois |
|---|---|---|
| Itens do menu | 3,03:1 | 5,53:1 |
| Itens do menu com o mouse em cima | 4,33:1 | 6,44:1 |
| "Mostrar" | 4,45:1 | 5,78:1 |
| "Mostrar" com o mouse em cima ou pressionado (texto branco) | 4,69:1 | 6,09:1 |

- **Decisão**: o seletor do menu é idêntico ao do Bootstrap, porque um menos específico não teria efeito.
- **Como o teste funciona**: aplica as trocas do `theme.css` sobre o CSS do Bootstrap instalado, compõe a transparência sobre o fundo e calcula a razão da WCAG. Com a correção retirada, 4 dos 13 testes do arquivo falharam (3,03, 4,33 e 4,45, este também no estado desativado); com ela de volta, os 13 passaram.
- **O que o teste não acusa**: a retirada só das trocas de borda ou do fundo cheio do "Mostrar", porque os valores originais do Bootstrap não ficam abaixo de 4,5:1 nesses estados (as bordas não são texto).
- **Botão desativado**: "Mostrar" nunca fica desativado nas telas atuais (nenhuma passa `disabled` ao campo). Já os botões "Criar conta" e "Entrar" ficam desativados durante o envio, com a opacidade de 65% do Bootstrap, e o contraste do texto cai para cerca de 3,2:1 (por conta). A WCAG isenta controles desativados e o plano não previa mudar isso; não foi alterado.
- **`npm run verify`**: saída 0; 28 arquivos, 269 testes, todos passando; 99,11% de linhas; construção, `check:build` e auditoria (0 vulnerabilidades) sem erro. 
- **Navegador**: medição refeita sobre o `dist` novo, em Chrome 159 e Edge 159, com API simulada: 58 de 58 verificações em cada um, menor contraste 5,53:1. Essa medição não acusou as mensagens de erro dos campos, corrigidas na Fase H.

## Correção da cor dos erros (Fase H, 2026-12-23)

Volta do Build and Test: as mensagens de erro dos campos de "Criar conta" e "Entrar" estavam abaixo de 4,5:1 (NFR4.1).

| Arquivo | Mudança |
|---|---|
| `src/shared/theme.css` | `--bs-form-invalid-color` (texto) e `--bs-form-invalid-border-color` (borda do campo) passam a `#b02a37`, o mesmo valor de `--bs-danger` |
| `src/main.test.jsx` | 1 caso novo na tabela de contraste e um ajuste no leitor de CSS do teste |

| Texto | Antes | Depois |
|---|---|---|
| Mensagens de erro dos campos, sobre o fundo da página | 4,30:1 | 6,16:1 |

- **Teste antes e depois**: com o tema ainda sem a correção, o caso novo falhou com 4,295 (1 dos 14 testes do arquivo); com a correção, os 14 passaram.
- **Ajuste no leitor de CSS**: o arquivo do Bootstrap começa com `@charset`, que ficava colado ao primeiro seletor e escondia do teste o `:root` original. Sem o ajuste, o caso novo falhava por não achar a cor, e não pelo contraste.
- **O que o teste não acusa**: a retirada só da troca da borda, que não é texto.
- **`npm run verify`**: saída 0; 28 arquivos, 270 testes, todos passando; 99,11% de linhas; construção, `check:build` e auditoria (0 vulnerabilidades) sem erro.
- **Navegador**: a medição do contraste no navegador ainda não foi refeita com esta correção; ela cabe ao Build and Test.

## Desvios do plano

1. **ESLint 9 em vez da versão mais recente (10)**: `eslint-plugin-react` ainda não aceita ESLint 10 como dependência de pares; fixados `eslint@9` e `@eslint/js@9` (resolução de dependências pelo `npm install`, sem `--force`). O npm avisa que a 9.x já não tem suporte; trocar quando o plugin aceitar a 10.
2. **Nome do modo local**: `npm run build` usa `vite build --mode localbuild`, porque o Vite proíbe `local` como nome de modo (conflito com o sufixo `.local` dos arquivos `.env`). O comportamento é o do plano: aceita `http://localhost` e usa o endereço padrão se a variável faltar.
3. **Alvo de navegadores**: o plano pede "as duas últimas versões" de Chrome, Edge e Firefox; sem como consultar a versão atual aqui, o `build.target` fixa um piso conservador (`chrome140`, `edge140`, `firefox140`), mais antigo que as duas últimas. Gera código que roda em versões posteriores; subir o piso é uma troca de número em `vite.config.js`.
4. **Arquivos além dos listados**: `src/shared/services.jsx` (contexto dos serviços, para as telas receberem SessionStore, ApiClient e `returnTo` e os testes montarem os seus) e `src/test/` (preparação e MSW). O estado do aviso e do e-mail sugerido viaja pelo estado da rota, e não por um módulo à parte.
5. **`returnTo.set` regrava**: a gravação "uma só vez" vem do fim de sessão acontecer uma única vez (comparar e limpar), e não de ignorar gravações seguintes; assim uma rota guardada e nunca usada não trava a próxima. Só aceita rotas internas.
6. **Busca de referências externas**: além de `http(s)://`, também acusa endereços começando em `//` (carregam da rede do mesmo jeito).
7. **Testes de `build/`** rodam no ambiente Node (`// @vitest-environment node`) e criam pastas temporárias em `node_modules/.cache`, dentro do projeto e ignorada pelo Git.
8. **Teste de fumaça do passo 2** (`src/shared/smoke.test.js`) foi criado, passou e foi removido quando os testes reais do passo 5 existiram, como a instrução prevê.
9. Durante a construção, a primeira versão do `aria-invalid` estava ausente nos campos com erro (o React Bootstrap só aplica a classe visual); um teste apontou, e `CampoDeFormulario` passou a definir o atributo.
