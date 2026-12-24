# Desenho de Segurança — u2-biblia

Base: `security-requirements`, `functional-spec`, `tech-stack-decisions`, `contract-summary` (contrato 2) e o `security-design` da u1-conta, que vale para todo o site. Esta parte só lê e não tem login: não manipula senha nem token. Não houve pergunta a você.

## Dados e armazenamento (NFR5.1)

| Requisito | Solução |
|---|---|
| NFR5.1 | A área não usa o armazenamento do navegador nem o SessionStore. A escolha (livro e capítulo) vive só no endereço da página; as listas vivem na memória da tela e somem ao fechá-la. Um teste espia as gravações no armazenamento e confere que abrir livros, capítulos e versículos não grava nada |

## Chamadas sem token (NFR5.3, NFR5.5)

| Requisito | Solução |
|---|---|
| NFR5.3 | As três chamadas usam `apiClient.request({ path })` sem `auth` (o padrão do ApiClient é sem token; o cabeçalho de autorização só é montado quando `auth` é verdadeiro). Assim o token de quem está logada nunca sai para ler a Bíblia, mesmo que a API passe a recusar token ruim em rotas abertas. Um teste com sessão ativa confere que as três chamadas saem sem o cabeçalho |
| NFR5.5 | Sem mudança: a origem configurada, a recusa de `http` em página `https` e a construção de publicação só com `https` já estão no ApiClient e na construção da u1-conta |

## Texto exibido (NFR5.6, NFR5.7)

| Requisito | Solução |
|---|---|
| NFR5.6 | Nome de livro, número de capítulo e texto de versículo entram como texto do React (nós de texto, que o React escapa); nenhuma inserção de HTML bruto, e a regra de estilo da u1-conta que proíbe `dangerouslySetInnerHTML` (`react/no-danger`) vale para os arquivos novos. O texto é mostrado como veio: sem `trim` nem substituição; só a ordenação mexe na lista, nunca no conteúdo. Um teste usa `<b>x</b>` no nome do livro e no texto do versículo e confere que aparece literal |
| NFR5.7 | Sem fonte, ícone ou estilo externo: a marca "✓" é um caractere do próprio texto, e as regras da área ficam em `src/bible/bible.css`. A verificação de construção da u1-conta (`check:build`) continua sem achar referência externa; a política de conteúdo do site (`default-src 'self'`) é a segunda barreira |

## Dependências (NFR5.8)

Nenhuma dependência nova. O arquivo de travamento não muda por causa desta parte e a auditoria do `verify` segue valendo.

## Endereço da página como entrada não confiável (NFR5.9)

O caminho depois de `/biblia` é digitado ou colado por qualquer pessoa e por isso é tratado como entrada de fora. Uma função pura, `lerLocalizacaoBiblia(restante)`, em `src/bible/`, é o único lugar que o interpreta.

> **Errata da construção.** Na versão instalada do React Router (7.18), `useParams()['*']` devolve o curinga com `%2F` já trocado por `/`, ao contrário do que está descrito abaixo; isso tornaria o livro `A%2FB` e "livro A, capítulo B" indistinguíveis. A construção, por isso, lê `useLocation().pathname` bruto na função `restanteDoCaminho` (em `src/bible/localizacao.js`), decodifica cada trecho uma vez, mantém `%2F` como texto e tolera `%` solto sem lançar erro; `lerLocalizacaoBiblia(restante)` ficou como descrito. Limite aceito e registrado no `code-summary.md`: um livro cujo nome tenha o texto literal `%2F` volta como `/`. Esta errata vale no lugar do texto da próxima seção sobre a origem do texto.

**De onde vem o texto que ela recebe.** Do restante do caminho que o React Router entrega à rota com curinga (`useParams()['*']`), e não de `useLocation().pathname`. O React Router já decodifica cada trecho desse restante uma vez e mantém `%2F` como texto `%2F`, para que uma barra dentro do nome não vire separador; se a decodificação falhar (`%` solto, sequência malformada), ele devolve o trecho como veio, sem lançar erro. A função, portanto, **não decodifica de novo** (decodificar duas vezes quebraria nomes com `%25`); ela só separa os trechos por `/` e troca `%2F` por `/` dentro do nome do livro.

```
lerLocalizacaoBiblia(restante):             // já decodificado pelo roteador
  partes = restante.split('/') sem vazios
  mais de 2 partes -> { livro: null, capitulo: null }
  livro = partes[0] com '%2F' trocado por '/'   (vazio -> null)
  capitulo = só se partes[1] casa /^[1-9][0-9]*$/ e é inteiro seguro -> número; senão null
  devolve { livro, capitulo }
```

| Caso | Resultado |
|---|---|
| Nome com `&`, `?`, `#`, acentos, espaço | já chega como texto; vai para a consulta por `URLSearchParams` (codificado), nunca por concatenação de texto |
| `%` solto ou sequência malformada (`%E0%A4%A`) | o roteador devolve o trecho como veio; a função o trata como nome de livro; a API devolve lista vazia e a coluna Capítulos mostra o estado vazio, como para qualquer livro desconhecido (NFR5.9); sem erro e sem quebra |
| `%2F` no nome | vira `/` dentro do nome, sem criar outro trecho do caminho |
| Livro vazio (`/biblia//3`) | `null`: sem escolha, sem chamada |
| Capítulo `abc`, `0`, `-1`, `1.5`, `01`, inteiro fora do intervalo seguro | `null`: a coluna Texto mostra "Escolha um capítulo." e a API de versículos não é chamada. `01` e semelhantes (zeros à esquerda) valem como não inteiro positivo, pois o endereço que a área monta nunca os produz |
| Livro que não existe com capítulo válido | segue o desenho funcional: lista de capítulos vazia mostra "Nenhum capítulo encontrado para este livro."; a chamada de versículos devolve vazio e mostra o estado vazio, sem erro |
| Mais de dois trechos (`/biblia/a/1/x`) | tratado como sem escolha |

O capítulo só existe com livro, porque vem sempre depois dele no caminho. Não há limite de tamanho para o nome do livro: o tamanho do endereço já é limitado pelo navegador e pela API, e um nome enorme só devolve lista vazia.

Os links que a própria área monta (livros, capítulos, anterior e próximo) usam `encodeURIComponent` no nome do livro. Um teste de ida e volta (montar o link, passar pelo roteador, ler com `lerLocalizacaoBiblia`) confere que o mesmo livro volta para nomes como "1 Samuel", "Gênesis" e um nome inventado com `&`, `/` e `%`.

## Ameaças consideradas

| Ameaça | Resposta |
|---|---|
| Marcação executável no texto vindo da API | NFR5.6, com NFR5.7 como segunda barreira |
| Endereço manipulado para alterar a consulta (injeção de parâmetros) | NFR5.9: parâmetros montados por `URLSearchParams`, capítulo só inteiro positivo |
| Vazamento do token | NFR5.3 |
| Direitos autorais do texto bíblico | Risco do projeto, não de segurança; fica nos pontos em aberto da especificação funcional |

## Em aberto

- Os mesmos da especificação funcional (ordem dos livros e direitos do texto). Nenhum novo.
