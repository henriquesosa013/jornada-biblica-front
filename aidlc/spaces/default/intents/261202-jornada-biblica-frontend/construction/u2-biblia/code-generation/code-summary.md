# Resumo da Geração de Código — u2-biblia

## O que foi feito

A tela da Bíblia (T5) está pronta e substitui a tela provisória: três colunas (Livros, Capítulos e Texto), escolha guardada no endereço (`/biblia`, `/biblia/<livro>`, `/biblia/<livro>/<n>`), botões de capítulo anterior e próximo, e estados de carregando, demora, erro e vazio em cada coluna. Nenhuma dependência nova, nenhuma mudança em `package.json`, no arquivo de travamento, no Vite, no ESLint, no `vercel.json` nem no `.gitignore`. Nada novo no armazenamento do navegador.

## Arquivos

Criados em `src/bible/`:

| Arquivo | Papel |
|---|---|
| `bibleApi.js` | três chamadas abertas (sem token), validação do formato, ordenação, capítulos sem repetidos |
| `localizacao.js` | `restanteDoCaminho`, `lerLocalizacaoBiblia`, `linkBiblia`, `vizinhosDoCapitulo` |
| `useApiList.js` | gancho de leitura de uma lista (chave em texto, estado calculado na renderização) |
| `BibleArea.jsx` | título "Bíblia", `tela-biblia`, lê o endereço, usa o gancho três vezes, foco no cabeçalho |
| `ColunaLivros.jsx`, `ColunaCapitulos.jsx`, `ColunaTexto.jsx`, `NavegacaoCapitulo.jsx` | colunas e botões |
| `bible.css` | grade 25% / 15% / restante, rolagem, largura de 70 caracteres, contraste dos desativados |
| `bibleApi.test.js`, `localizacao.test.jsx`, `useApiList.test.jsx`, `Colunas.test.jsx`, `NavegacaoCapitulo.test.jsx`, `BibleArea.test.jsx` | testes |

Modificados: `src/app/areas.js` (campo opcional `routePath`, Bíblia usa `BibleArea` e `/biblia/*`), `src/app/AppShell.jsx` (`area.routePath ?? area.path`), `src/app/AppShell.test.jsx` (3 testes novos de curinga e uma verificação a mais), `src/test/server.js` (respostas padrão do MSW e dados de exemplo exportados). Removido: `src/bible/BibliaProvisoria.jsx`.

## Decisões principais

- **Estado calculado na renderização** (`useApiList`): o resultado guardado leva a chave e a tentativa; chave ou tentativa diferente da atual vale `pendente`. Assim a regra `react-hooks/set-state-in-effect` passa sem exceção, trocar de livro nunca mostra dados do livro antigo, e "Tentar de novo" volta a `pendente` em vez de mostrar o erro antigo. A função de busca entra por `useEffectEvent`, para o efeito depender só da chave e da tentativa.
- **Foco**: o cabeçalho "<livro> <n>" tem `tabIndex={-1}`; os botões de vizinho marcam a intenção e um efeito em `BibleArea` foca o cabeçalho depois que o endereço muda. Escolher pela grade ou pela lista não move o foco. `bible.css` mostra o contorno de foco do cabeçalho sempre (`:focus`), porque foco por programa depois de clique de mouse não ativa `:focus-visible`.
- **Item sem `aria-hidden` no nome**: a marca "✓" é decorativa e fica fora do nome acessível ("Êxodo", "Capítulo 2").
- **Chaves das colunas**: Livros `"livros"`; Capítulos o nome do livro; Texto `"<livro>|<n>"`.

## Desvio do desenho (um)

**Leitura do endereço: `useLocation().pathname` em vez de `useParams()['*']`.** O desenho de segurança (NFR5.9) afirma que o React Router mantém `%2F` como texto no curinga. Na versão instalada (react-router-dom 7.18) isso não acontece: `useParams()['*']` devolve `%2F` já trocado por `/`, e `A%2FB` (um livro) fica igual a `A/B` (livro e capítulo). Isso foi visto pelo teste de ida e volta do link que o próprio desenho pede (falhou com `<b>x</b>` e com `Cantares & Co/Sub 100%`). A correção foi acrescentar `restanteDoCaminho(pathname)` em `localizacao.js`: lê o caminho bruto, decodifica cada trecho uma vez, mantém `%2F` como texto e tolera `%` solto sem lançar erro. `lerLocalizacaoBiblia(restante)` ficou exatamente como no desenho (não decodifica de novo, troca `%2F` por `/`, regex do capítulo). A rota continua `/biblia/*`. Limite conhecido e aceito: um nome de livro que contenha o texto literal `%2F` volta como `/` (não existe livro assim).

## Testes

Estratégia Standard, test-after (cada camada implementada, depois testada).

| Arquivo | Testes |
|---|---|
| `bibleApi.test.js` | 9 |
| `localizacao.test.jsx` | 22 (inclui 6 de ida e volta pelo roteador e 8 capítulos inválidos) |
| `useApiList.test.jsx` | 8 |
| `Colunas.test.jsx` | 12 |
| `NavegacaoCapitulo.test.jsx` | 6 |
| `BibleArea.test.jsx` | 14 (integração: AppShell + BibleArea + ApiClient + MSW) |
| `AppShell.test.jsx` | 3 novos, mais uma verificação acrescentada a um existente |

Resultados: `npx vitest run src/bible src/app`: 8 arquivos, 85 testes, todos passam. `npx vitest run src build --coverage`: 16 arquivos, 161 testes, todos passam; cobertura de linhas do projeto 98,92% (piso 80% intocado). `npm run verify`: lint, formatação, testes com cobertura, construção, `check:build` e `npm audit` (0 vulnerabilidades; a auditoria usou a rede) passaram.

Verificação de que os testes não são vazios: remover o descarte de respostas antigas do `useApiList` faz 4 testes falharem (3 do gancho e o de resposta atrasada da área).

## Testes não executados e verificação manual (ponto de verificação)

- As três rotas de verdade (CORS, contrato 2) e a ordem tradicional dos livros (AC2.1.1, Q2) com a API local ligada.
- Chrome, Edge e Firefox (NFR2.1) e largura de 1024 px sem rolagem horizontal (NFR3.1).
- Lighthouse de acessibilidade e olhada nos botões desativados (NFR4.1; a conta 5,907:1 está no desenho e as quatro variáveis são conferidas por teste).
- Política de conteúdo contra o resultado da construção (`check:build` já confere a construção local).
- Os avisos de 1 s, 5 s e 60 s foram testados com relógio simulado no gancho com o ApiClient de verdade; a área não repete esse teste.
- Direitos autorais do texto bíblico: risco do projeto, fora desta parte.
