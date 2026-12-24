# Plano de Geração de Código — u2-biblia

## Summary

- Builds: a leitura da Bíblia sem login (tela T5): colunas Livros, Capítulos e Texto, escolha guardada no endereço da página, botões de capítulo anterior e próximo, estados de carregando, demora, erro e vazio por coluna; substitui a tela provisória da Bíblia.
- Touches: a pasta nova `src/bible/` (área, três colunas, navegação de capítulo, leitura do endereço, gancho de leitura, adaptador das chamadas, estilos), e mudanças pequenas e compatíveis em `src/app/areas.js`, `src/app/AppShell.jsx`, `src/app/AppShell.test.jsx` e `src/test/server.js`; remove `BibliaProvisoria.jsx`.
- Tests: cerca de 50 testes automáticos (Vitest, Testing Library e MSW), 5 a 8 por componente, mais testes de integração dos fluxos de leitura; piso de 80% de linhas do projeto inteiro, sem dependência nova.

Base: `functional-spec`, `frontend-components`, `performance-design`, `security-design`, `logical-components`, `infrastructure-specification`, `cicd-pipeline`, `tech-stack-decisions`, `contract-summary` (contrato 2), `unit-of-work` (U2) e `requirements`. Postura de testes: test-after, estratégia Standard, piso de 80% de linhas.

## Decisões de organização

- Código de aplicação no mesmo projeto (nada de criação de projeto: a base da u1-conta já existe). Tudo da área em `src/bible/`, ao lado dos seus testes (`*.test.js` e `*.test.jsx`).
- Sem dependência nova, sem mudança em `package.json`, no arquivo de travamento, na configuração do Vite, do Vitest, do ESLint, no `vercel.json` nem no `.gitignore`.
- O endereço é a fonte da escolha: `/biblia`, `/biblia/<livro>` e `/biblia/<livro>/<capítulo>`; a rota da Bíblia passa a ter curinga (`/biblia/*`) por meio de um campo opcional `routePath` do registro de áreas (o `path` continua sendo o do link do menu).
- Os elementos interativos recebem `data-testid`.
- Nenhum elemento de modelo de dados novo e nada novo no armazenamento do navegador (NFR5.1).

## Mudanças em arquivos que já existem

| Arquivo | Mudança | Motivo |
|---|---|---|
| `src/app/areas.js` | O registro da Bíblia troca o componente para a área nova e ganha `routePath: '/biblia/*'`; o comentário do registro explica o campo | Rota com curinga sem mudar o link do menu (`functional-spec`, ponto de encaixe) |
| `src/app/AppShell.jsx` | `<Route path={area.routePath ?? area.path}>` | Usa o curinga quando existe; as demais áreas não mudam |
| `src/app/AppShell.test.jsx` | Ajusta os testes que abrem `/biblia` para a tela real (título "Bíblia" nível 1 e `tela-biblia` continuam); acrescenta teste de `routePath` com curinga e `aria-current` no menu em subcaminho | A tela provisória deixa de existir |
| `src/test/server.js` | Acrescenta respostas padrão do MSW para `GET /bible/books`, `/bible/chapters` e `/bible/verses` e dados de exemplo exportados | Os testes da casca que abrem `/biblia` não podem chamar a API de verdade; os testes novos trocam as respostas com `server.use(...)` |
| `src/bible/BibliaProvisoria.jsx` | Removido (substituído por `BibleArea.jsx`) | Escopo da u2-biblia |

## Comandos que o plano roda

- `npx vitest run src/bible src/app` ao longo dos passos (testes da parte e da casca alterada).
- `npm run verify` no fim (estilo, testes com cobertura, construção, verificação da construção e auditoria).
- Nada é instalado, nada é publicado, nada é commitado e a API não é alterada.

## Passos

### Fase A: base do registro de áreas

- [x] **Passo 1 — Rota com curinga no registro de áreas** (US2.1; NFR8.1)
  Em `src/app/areas.js` acrescenta o campo opcional `routePath` (documentado no cabeçalho do arquivo) e em `src/app/AppShell.jsx` usa `area.routePath ?? area.path` como rota. O `NavBar` não muda: continua usando `path` para o link.
- [x] **Passo 2 — Respostas padrão da API simulada** (NFR7.1)
  Em `src/test/server.js` acrescenta as três rotas da Bíblia com poucos livros, capítulos e versículos de exemplo, exportados para os testes.

### Fase B: adaptador das chamadas (camada de acesso a dados)

- [x] **Passo 3 — Adaptador `bibleApi.js`** (US2.1; AC2.1.1 a AC2.1.4; NFR1.5, NFR5.3, NFR5.6, NFR5.9)
  `src/bible/bibleApi.js`: `carregarLivros(apiClient, opcoes)`, `carregarCapitulos(apiClient, livro, opcoes)` e `carregarVersiculos(apiClient, livro, capitulo, opcoes)`. Cada uma chama `apiClient.request({ path, onState })` sem `auth`, com a consulta montada por `URLSearchParams`; valida o formato (livros são textos, capítulos são inteiros, versículos têm `versiculo` inteiro e `texto` em texto; qualquer item fora do formato faz o resultado inteiro valer `{ok:false, kind:'unexpected'}`); ordena capítulos e versículos por número, mantém os livros na ordem da API (Q2), reduz capítulos repetidos à primeira ocorrência e não mexe no texto dos versículos.
- [x] **Passo 4 — Testes do adaptador**
  Executa os testes do passo 3 (ver tabela de testes).

### Fase C: lógica da tela (lógica de negócio)

- [x] **Passo 5 — Leitura do endereço e capítulos vizinhos** (US2.1, US2.2; AC2.2.1 a AC2.2.3; NFR5.9)
  `src/bible/localizacao.js`: `lerLocalizacaoBiblia(restante)` (separa o restante do caminho que o roteador entrega, sem decodificar de novo, troca `%2F` por `/` no nome, valida o capítulo com `^[1-9][0-9]*$` e inteiro seguro, mais de dois trechos vale sem escolha), `linkBiblia(livro, capitulo)` (monta `/biblia/<livro>/<n>` com `encodeURIComponent` no nome) e `vizinhosDoCapitulo(capitulos, capituloAtual)` (anterior e próximo pela posição na lista; `null` nas pontas, com um só capítulo e com capítulo fora da lista).
- [x] **Passo 6 — Gancho de leitura** (NFR1.1 a NFR1.4)
  `src/bible/useApiList.js`: recebe uma chave em texto (ou `null`) e uma função `buscar({onState})`; devolve `{estado, dados, tentarDeNovo}` com o desenho do `performance-design` (resultado guardado com a chave, estado calculado na renderização, `pendente` antes de 1 s, `loading` e `slow` do ApiClient, `idle` para chave nula, limpeza do efeito, tentativa por contador, nada de `setState` síncrono dentro do efeito).
- [x] **Passo 7 — Testes da lógica** (passos 5 e 6)

### Fase D: telas (comportamento do front-end)

- [x] **Passo 8 — Colunas, navegação e área** (US2.1, US2.2; AC2.1.1 a AC2.2.3; NFR1.1 a NFR1.5, NFR3.1, NFR3.2, NFR4.1 a NFR4.3, NFR5.6)
  Em `src/bible/`: `BibleArea.jsx` (título "Bíblia" como `h1` com `id`, `data-testid="tela-biblia"`, lê o restante do caminho com `useParams()['*']`, monta as três chaves e usa o gancho três vezes), `ColunaLivros.jsx`, `ColunaCapitulos.jsx` e `ColunaTexto.jsx` (cabeçalho "<livro> <n>" focável por programa e sempre visível quando há capítulo no endereço, versículos com número em destaque pequeno e texto como texto, estados por coluna com `EstadoDaChamada`), `NavegacaoCapitulo.jsx` ("Capítulo anterior" e "Próximo capítulo"; desativados nas pontas e enquanto a lista de capítulos não está pronta; ao clicar marca a intenção de foco, navega e o cabeçalho recebe o foco) e `bible.css` (grade 25% / 15% / restante com `min-width: 0`, rolagem própria só em Livros e Capítulos, largura de leitura de 70 caracteres, item escolhido com marca "✓" decorativa, variáveis `--bs-btn-disabled-*` nos botões de `.bible-nav`). Cada coluna é uma `<section>` com `aria-labelledby`, a grade de capítulos é um `role="group"` com nome "Capítulos", cada botão tem o nome "Capítulo <n>" e o atual leva `aria-current="true"`.
- [x] **Passo 9 — Troca da tela provisória e ajuste dos testes da casca** (US2.1)
  `src/app/areas.js` passa a usar `BibleArea`; remove `src/bible/BibliaProvisoria.jsx`; ajusta `src/app/AppShell.test.jsx` conforme a tabela de mudanças.
- [x] **Passo 10 — Testes das telas e dos fluxos de integração** (passos 8 e 9; ver tabela de testes)

### Fase E: verificação e documentação

- [x] **Passo 11 — Verificação completa**
  Roda `npm run verify`. Cobertura de linhas do projeto inteiro deve continuar acima de 80%, sem alterar o piso; se `check:build` ou o estilo reprovarem por causa da área (por exemplo, `react-hooks/set-state-in-effect`), o código é corrigido, não a regra.
- [x] **Passo 12 — Documentação e rastreabilidade**
  Comentários só onde a razão não é óbvia; `code-summary.md` com o que foi feito, o que foi verificado e o que ficou para a verificação manual com a API local; `traceability.json` e `source-manifest.json`.

## Histórias, critérios e passos

| História | Critérios | Passos |
|---|---|---|
| US2.1 Ler um capítulo sem conta | AC2.1.1 (livros na ordem da API) | 3, 8 (testes: 4, 10) |
| US2.1 | AC2.1.2 (capítulos em ordem numérica) | 3, 8 |
| US2.1 | AC2.1.3 (versículos em ordem e sem alteração) | 3, 8 |
| US2.1 | AC2.1.4 (erro e vazio com texto próprio; "Tentar de novo") | 3, 6, 8 (testes: 4, 7, 10) |
| US2.2 Capítulo vizinho | AC2.2.1 a AC2.2.3 | 5, 8 (testes: 7, 10) |
| Endereço como escolha (Q1) | B5, NFR5.9 | 1, 5, 8, 9 |
| Ordem dos livros (Q2) | confirmada só com a API local | verificação manual no ponto de verificação |

## Testes (estratégia Standard, 5 a 8 por componente)

| Componente | Testes planejados | Quantidade |
|---|---|---|
| Adaptador (`bibleApi.js`) | livros devolvidos na ordem da API; capítulos ordenados e sem repetidos; versículos ordenados por `versiculo` e texto intacto; item fora do formato vira `unexpected`; lista vazia vira dado vazio (não erro); `unavailable` e `unexpected` do ApiClient passam adiante; consulta codificada com `&`, `/`, `?` e acentos; as chamadas saem sem cabeçalho de autorização mesmo com sessão ativa | 8 |
| Leitura do endereço e vizinhos | `/biblia`, `/biblia/<livro>`, `/biblia/<livro>/<n>`; `%2F` no nome; capítulo `abc`, `0`, `-1`, `1.5`, `01`, `99999999999999999`; livro vazio; mais de dois trechos; ida e volta do link com "1 Samuel", "Gênesis" e nome com `&`, `/` e `%`; vizinhos no meio, nas pontas, com um capítulo, com lacuna e com capítulo fora da lista | 8 |
| Gancho `useApiList` | chave nula dá `idle`; pendente antes de 1 s; `loading` aos 1 s e `slow` aos 5 s; sucesso com dados e com lista vazia; erro; `tentarDeNovo` repete; troca de chave descarta a resposta antiga e já mostra `pendente` na renderização seguinte; dois efeitos em modo estrito não deixam resposta antiga vencer | 8 |
| Colunas e texto (Livros, Capítulos, Texto) | cada coluna mostra seu estado (sem escolha, carregando, demora, erro com "Tentar de novo", vazio, lista); item escolhido com `aria-current` e marca; texto com marcação (`<b>x</b>`) aparece literal no nome e no versículo; 176 versículos aparecem todos; cabeçalho aparece com o texto ainda carregando; falha em uma coluna não apaga as outras | 8 |
| Navegação de capítulo | "Anterior" desativado no primeiro e "Próximo" no último; ambos desativados com um capítulo, com lista não pronta e com capítulo fora da lista; clique navega ao vizinho; o foco vai para o cabeçalho depois do clique e não vai ao escolher pela grade; as variáveis de contraste dos desativados existem em `bible.css` | 6 |
| Área e fluxos de integração (AppShell + BibleArea + ApiClient + MSW) | abrir `/biblia` sem login; escolher livro e capítulo muda o endereço e mostra o texto; recarregar em `/biblia/<livro>/<n>` abre o mesmo capítulo; "voltar" volta à escolha anterior; endereço inválido não quebra e não chama versículos; livro inexistente mostra "Nenhum capítulo encontrado para este livro."; abrir a Bíblia com sessão ativa não grava nada no armazenamento | 7 |
| Registro de áreas e AppShell (alterados) | rota com curinga abre a mesma área em subcaminho e mantém o item de menu como página atual; área sem `routePath` continua com a rota de sempre; os testes existentes da casca continuam passando | 3 |

Total previsto: cerca de 48 testes novos ou alterados. A cobertura de linhas de pelo menos 80% do projeto inteiro é verificada pelo comando de cobertura e, depois, pela etapa Build and Test.

## O que não está neste plano

- Verificação com a API local de verdade (CORS, ordem tradicional dos livros), Chrome, Edge e Firefox, 1024 px e Lighthouse: manuais, no ponto de verificação (`monitoring-design.md`).
- Mudança na API, publicação na Vercel e permissão para publicar o texto bíblico.
- Versículo do dia (u4-extras), busca, favoritos e outras traduções.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implementar cada camada testável aplicável e, em seguida, escrever e executar os testes dessa camada.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: na entrevista (Q4), a escolha foi escrever os testes depois do código de cada parte, que é a ordem padrão do framework e a de menor atrito para quem trabalha sozinho e ainda está aprendendo front-end.\n- **Ordering**: Implementar cada camada testável aplicável e, em seguida, escrever e executar os testes dessa camada.\n- **Cobertura**: piso de 80% de cobertura de linhas e execução automática dos testes antes de integrar (padrão do plano `mvp`, mantido na entrevista, Q5).\n- **Estratégia de testes**: segue a `Test Strategy` ativa; os pisos do plano são aditivos e não a reduzem.\n- **Em aberto**: ferramentas de teste e de cobertura dependem da ferramenta de front-end, que ainda não foi escolhida; serão definidas junto com ela em etapas posteriores."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:6ffd566e2773385ecdb50932d77bf0f8198d0d3c87d58de5f8592ca8ec855f88",
  "contract_sha256": "sha256:ec0cf3a7afc9fd4fe3bf355194f04863f399aa53f637f8df30671896349ced80"
}
```
