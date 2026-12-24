## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T15:54:25Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u2-biblia/nfr-design/security-design.md > parágrafo "De onde vem o texto que ela recebe" (e o trecho equivalente em performance-design.md) | Os documentos de desenho ainda afirmam que o React Router entrega `useParams()['*']` com `%2F` mantido como texto. O código (`src/bible/localizacao.js`, `restanteDoCaminho` lendo `useLocation().pathname`) e o code-summary.md ("Desvio do desenho") dizem o contrário. O desvio está documentado com honestidade, mas quem ler só o desenho vai reintroduzir `useParams()['*']`. | Acrescentar uma nota de errata nos dois documentos de desenho apontando para `restanteDoCaminho` e para a seção "Desvio do desenho" do code-summary.md. Não precisa refazer o desenho. | New |
| R-02 | Minor | src/bible/localizacao.js > `restanteDoCaminho` e `lerLocalizacaoBiblia` | Dupla decodificação residual: executei `linkBiblia('A%2FB',1)`, que gera `/biblia/A%252FB/1`. A leitura devolve livro `A/B`, não `A%2FB`, porque `decodeURIComponent` produz o texto `%2F` e depois `lerLocalizacaoBiblia` troca `%2F` por `/`. Um trecho malformado como `%E0%2F` também vira `%E0/`. O resultado é inofensivo, porque o valor só vai para `URLSearchParams` e é renderizado como texto. A limitação para nomes com `%2F` literal está aceita e escrita no code-summary.md. | Opcional: manter o limite documentado. Se quiser fechar, fazer `restanteDoCaminho` preservar `%2F` apenas quando ele vier do caminho bruto, e não do texto já decodificado. | New |
| R-03 | Minor | src/bible/BibleArea.jsx > efeito de foco (`focoPendente`) | `focoPendente.current` só é limpo quando o efeito roda com o cabeçalho montado. Se um vizinho não alterar `livro` nem `capitulo` (por exemplo, o mesmo link clicado duas vezes), a flag fica armada e o foco pode ser puxado por uma troca posterior vinda da grade. Hoje os botões desativados nas pontas impedem esse caminho, e o teste de foco da grade passa. | Opcional: limpar a flag também quando a navegação não muda a localização, ou zerá-la no início de `escolherLivro` e `escolherCapitulo`. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `npx vitest run src/bible src/app` | 8 files, 85 tests passed | Bate com o esperado. |
| `npx vitest run src build --coverage` | 16 files, 161 tests passed; linhas 98.92% (554/560), statements 98.12%, branches 93.82%, funções 98.78% | O piso `thresholds: { lines: 80 }` em vite.config.js continua intacto (linha 33), com `src/test/**` e os testes excluídos da conta. |
| Verificação manual de `localizacao.js` | `100%`, `50%25` e `A/B` fazem ida e volta corretos; `A%2FB` não (ver o segundo achado) | Os casos reais de nomes de livro estão seguros. |

### Summary

A implementação cumpre o que o traceability.json marca como OK: `useApiList` guarda o resultado com chave e tentativa e calcula o estado na renderização; `bibleApi.js` usa `apiClient.request` sem `auth`, com `URLSearchParams`, validação de formato, ordenação numérica e capítulos sem repetição; a área tem foco no cabeçalho só após anterior/próximo, grupo "Capítulos", `aria-current`, sem `dangerouslySetInnerHTML` e sem `style=` inline. O CSS tem a grade 25/15/resto com `min-width: 0` e os pares de cor do botão desativado, e `BibliaProvisoria` não deixa import pendente. O desvio de `useLocation().pathname` é justificado e documentado, e só falta a errata nos documentos de desenho. Não há achado Critical nem Major.
