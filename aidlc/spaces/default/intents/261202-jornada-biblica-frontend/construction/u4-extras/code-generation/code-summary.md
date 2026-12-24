# Resumo da Geração de Código — u4-extras

## O que foi feito

A página inicial mostra o cartão "Um versículo para você" para qualquer pessoa; em qualquer falha o lugar fica vazio e o resto da página continua. Quem está logada ganhou o item "Perfil" no menu (depois do Quiz) e a tela `/perfil` com nome, e-mail e pontuação. As chamadas com login passam a sair com `cache: 'no-store'`. Nenhuma dependência nova, nenhuma mudança em `package.json`, no arquivo de travamento, no Vite, no Vitest, no ESLint, no `vercel.json` nem no `.gitignore`. Nada novo no armazenamento do navegador.

## Arquivos

Criados:

| Arquivo | Papel |
|---|---|
| `src/bible/versiculoApi.js` | `GET /bible/verseday` sem token, validação do formato |
| `src/bible/VersiculoDoDia.jsx` | cartão com região `aria-live`, carregando e demora, proteção de erro própria |
| `src/bible/versiculo.css` | largura máxima de 720 px do cartão |
| `src/account/perfilApi.js` | `GET /users/me` com token; devolve só `name`, `email` e `score` |
| `src/account/Perfil.jsx` | tela Perfil: lista de descrição, erro com "Tentar de novo" e foco no título |
| `src/bible/versiculoApi.test.js`, `src/bible/VersiculoDoDia.test.jsx`, `src/account/perfilApi.test.js`, `src/account/Perfil.test.jsx`, `src/app/extras.integration.test.jsx` | testes |

Modificados:

| Arquivo | Mudança |
|---|---|
| `src/app/areas.js` | entrada "Perfil" (`/perfil`, com login) depois do Quiz |
| `src/app/Home.jsx` | o lugar reservado recebe o cartão |
| `src/shared/apiClient.js` | `cache: 'no-store'` só nas chamadas com login |
| `src/test/server.js` | `VERSE_OF_DAY` e resposta padrão de `/bible/verseday` |
| `src/shared/apiClient.test.js` | um teste de `no-store` com e sem login |
| `src/app/AppShell.test.jsx` | o menu com sessão agora inclui "Perfil" (a mesma verificação, com o item novo) |
| `src/app/NavBar.jsx` | só o comentário que lista os itens do menu |

## Decisões principais

- **Resposta atrasada**: os dois efeitos têm limpeza com a marca `cancelado`, que ignora resposta e avisos de demora de uma chamada substituída.
- **Proteção do cartão**: um erro de desenho não mostra nada e registra uma mensagem fixa em `console.error`, sem dados.
- **`session-expired`**: a tela Perfil não faz nada; a base leva a Entrar e volta a `/perfil`.

## Desvios do plano

- `src/bible/versiculo.css` é um arquivo novo que o plano não nomeava; segue o padrão de `bible.css` e `quiz.css` para a largura de 720 px do desenho.
- `src/app/NavBar.jsx` não estava na lista de mudanças; só o comentário foi corrigido.
- Um teste a mais no cartão (8 em vez de 7), para a proteção de erro pedida pelo desenho.
- Nos fluxos, um caso confere que cada visita à página inicial pede outro versículo.

## Testes

Estratégia Standard, test-after.

| Grupo | Testes | Casos executados |
|---|---|---|
| Adaptadores e `no-store` | 8 | 21 |
| Cartão do versículo | 8 | 8 |
| Perfil | 7 | 7 |
| Fluxos (AppShell + MSW) | 6 | 7 (token recusado com 401 e com "erro no token") |

São 43 casos novos (217 antes, 260 depois).

Resultados:

- Antes das mudanças: `npx vitest run src build --coverage`, 23 arquivos, 217 testes, todos passam, 99,17% das linhas; `npm run lint` e `npm run format:check` sem apontamentos.
- `npx vitest run src/bible src/account src/app src/shared`: 19 arquivos, 190 testes, todos passam.
- `npm run verify`: lint, formatação, testes com cobertura (28 arquivos, 260 testes, todos passam), construção, `check:build` e `npm audit` (0 vulnerabilidades) passaram. Cobertura de linhas do projeto: 99,11% (piso de 80% intocado); `Perfil.jsx` 95,23% e `VersiculoDoDia.jsx` 95% (falta o retorno de erro que só roda se o ApiClient lançar).
- Conferência das proteções: retiradas as marcas `cancelado` e a checagem de `session-expired`, 3 testes falharam (resposta atrasada no cartão e no perfil, e `session-expired` no perfil); o código foi restaurado antes do `npm run verify`.

## Testes não executados e verificação manual

- `GET /bible/verseday` e `GET /users/me` com a API local ligada (CORS, 401).
- Chrome, Edge e Firefox (NFR2.1), 1024 px sem rolagem horizontal (NFR3.1).
- Lighthouse para o contraste (NFR4.1) e percurso com teclado e leitor de tela no navegador de verdade.
- Política de conteúdo no navegador e recarregar `/perfil` depois de publicar (NFR8.1).
