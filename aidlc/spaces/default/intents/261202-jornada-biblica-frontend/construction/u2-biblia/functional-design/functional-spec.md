# Especificação Funcional — u2-biblia

Base: `unit-of-work` (U2), `unit-of-work-story-map`, `stories` (US2.1 e US2.2), `requirements`, `components` (BibleArea), `contract-summary` (contrato 2, Bíblia), `mockups` (T5), `interaction-spec` e `functional-design-questions.md` (Q1: escolha no endereço; Q2: ordem dos livros pela API). Esta parte é do tipo `ui`: não tem entidades próprias nem regras numeradas; este documento é a fonte de verdade dos fluxos, dos estados e da tela.

## Escopo

- Leitura da Bíblia sem login: escolher um livro, escolher um capítulo, ler os versículos e passar ao capítulo anterior ou próximo.
- Substitui a tela provisória da Bíblia (`BibliaProvisoria`) sem mudar o item de menu; a rota passa a aceitar subcaminhos (Q1). Ponto de encaixe: o registro de áreas (`src/app/areas.js`) hoje tem um só campo `path` por área, usado tanto como rota (`AppShell`) quanto como destino do link do menu (`NavBar`). Esta parte acrescenta ao registro um campo opcional `routePath` (por exemplo `/biblia/*`): quando existe, o `AppShell` o usa como rota, e o `NavBar` continua usando `path` (`/biblia`) como destino do link. As áreas que não definem `routePath` seguem como estão. A rota da Bíblia é uma só, com curinga, e o componente da área lê livro e capítulo do restante do caminho; assim, trocar de livro ou de capítulo não remonta a área e a lista de livros já carregada é mantida.
- Usa só as rotas de leitura já existentes na API, que não pedem login.
- Fora: versículo do dia (u4-extras), busca por palavra, marcação ou favoritos, outras traduções.

## Dados que a parte maneja

| Dado | Dono | Onde vive | Observação |
|---|---|---|---|
| Livro e capítulo abertos | endereço da página | caminho `/biblia/<livro>/<capítulo>` | fonte de verdade da escolha atual (Q1); recarregar, "voltar" e copiar o link funcionam |
| Lista de livros | BibleArea | memória da tela | carregada uma vez ao abrir a área; mantida enquanto a área estiver aberta |
| Capítulos do livro aberto | BibleArea | memória da tela | recarregada ao trocar de livro |
| Versículos do capítulo aberto | BibleArea | memória da tela | recarregada ao trocar de capítulo |
| Estado de cada coluna | SharedUi (`EstadoDaChamada`) | memória da tela | `idle` (sem escolha), `loading`, `slow`, `error`, `empty`, `ready` |

Nada é gravado no armazenamento do navegador e nada do SessionStore é usado: as três chamadas são abertas.

## Resultado das chamadas à API (ApiClient)

Todas usam o ApiClient existente, sem token (`auth: false`), com os avisos de 1 s e 5 s e o limite de 60 s da parte u1-conta (NFR1). O valor de `kind` vem do mapeamento fechado da u1-conta; nada novo é acrescentado a ele.

| Chamada | Resposta da API | Resultado na tela |
|---|---|---|
| `GET /bible/books` | 200 com lista de textos | `ready`; a ordem da API é mantida (Q2) |
| `GET /bible/books` | 200 com lista vazia | `empty`: "Nenhum livro encontrado." |
| `GET /bible/chapters?book=<livro>` | 200 com lista de números | `ready`; ordenada em ordem numérica |
| `GET /bible/chapters?book=<livro>` | 200 com lista vazia (livro inexistente ou sem capítulos) | `empty`: "Nenhum capítulo encontrado para este livro." |
| `GET /bible/verses?book=<livro>&chapter=<n>` | 200 com lista de versículos | `ready`; ordenada por número do versículo |
| `GET /bible/verses?book=<livro>&chapter=<n>` | 200 com lista vazia | `empty`: "Nenhum versículo encontrado para este capítulo." |
| qualquer uma | 5xx, falha de rede ou 60 s esgotados (`unavailable`) | `error`: "Não foi possível falar com o servidor." com "Tentar de novo" na coluna |
| qualquer uma | outro código, ou corpo que não é lista do formato esperado (`unexpected`) | `error`, como acima |

Formato esperado: livros são textos; capítulos são números inteiros; cada versículo tem `versiculo` (inteiro) e `texto` (texto). Um item fora desse formato faz a resposta inteira valer como `unexpected`, em vez de mostrar texto pela metade. Os campos `book` e `chapter` do versículo não são usados: o livro e o capítulo vêm do endereço.

Os valores de livro e de capítulo vão codificados na consulta (acentos e espaços, como em "1 Samuel", "Gênesis"). No caminho do endereço da página, o nome do livro é codificado ao montar o link (`/biblia/1%20Samuel/3`) e decodificado ao ler o endereço; um nome com `/` no meio é codificado como `%2F`, para não virar um segundo trecho do caminho. O texto do versículo é mostrado exatamente como veio (AC2.1.3: "sem alteração"), como texto simples.

## Ordenação

| Lista | Regra |
|---|---|
| Livros | Na ordem que a API devolve (Q2). A verificação com a API local confere se é a ordem tradicional; se não for, a correção é uma mudança posterior, não uma lista fixa de 66 livros no site |
| Capítulos | Ordem numérica crescente, mesmo que a API devolva fora de ordem (AC2.1.2) |
| Versículos | Ordem numérica crescente de `versiculo`, mesmo que a API devolva fora de ordem (AC2.1.3). Versículos repetidos, se vierem, são todos mostrados |

## Máquina de estados da tela

A escolha atual é lida do endereço; a tela não guarda a escolha à parte.

| Endereço | Coluna Livros | Coluna Capítulos | Coluna Texto |
|---|---|---|---|
| `/biblia` | lista; nenhum item escolhido | "Escolha um livro para começar." | "Escolha um capítulo." |
| `/biblia/<livro>` | lista; livro escolhido marcado | lista de capítulos do livro | "Escolha um capítulo." |
| `/biblia/<livro>/<n>` | livro marcado | capítulo `n` marcado | cabeçalho "<livro> <n>", versículos e botões de capítulo |
| `/biblia/<livro>/<n>` com `n` que não é inteiro positivo (inclui `01`, zeros à esquerda, e números fora do intervalo seguro) | livro marcado | lista de capítulos; nenhum marcado | "Escolha um capítulo." (o endereço inválido não derruba a tela nem chama a API de versículos) |

Cada coluna tem o seu próprio estado de chamada, para que uma falha em uma não apague as outras.

## Fluxos

### B1. Abrir a Bíblia (US2.1, AC2.1.1)
1. A pessoa abre o item "Bíblia" do menu ou o endereço `/biblia`. Não precisa de login.
2. A tela mostra o título "Bíblia" e a coluna Livros em `loading` (o indicador de carregando aparece em até 1 s). As colunas Capítulos e Texto mostram os textos de "sem escolha".
3. `ready`: os livros aparecem na ordem da API (Q2). `empty` ou `error`: como na tabela de chamadas, com "Tentar de novo" na coluna Livros.

### B2. Escolher um livro (US2.1, AC2.1.2)
1. A pessoa escolhe um livro na coluna Livros (clique, ou Enter com o foco no item).
2. O endereço passa a `/biblia/<livro>` (acrescenta uma entrada ao histórico do navegador). O livro fica marcado.
3. A coluna Capítulos entra em `loading` e a coluna Texto volta a "Escolha um capítulo." (o capítulo anterior não vale para o livro novo).
4. `ready`: capítulos em ordem numérica, como grade de botões numerados. `empty` ou `error`: na coluna Capítulos, com "Tentar de novo" no erro.

### B3. Escolher um capítulo (US2.1, AC2.1.3, AC2.1.4)
1. A pessoa escolhe um capítulo na grade.
2. O endereço passa a `/biblia/<livro>/<n>` (nova entrada no histórico). O capítulo fica marcado.
3. O cabeçalho "<livro> <n>" aparece de imediato (B4, passo 1). A área dos versículos entra em `loading`; ao chegar, mostra cada versículo com o número em destaque pequeno e o texto, em ordem numérica, com largura de leitura de até 70 caracteres.
4. `empty`: "Nenhum versículo encontrado para este capítulo." `error`: "Não foi possível falar com o servidor." com "Tentar de novo", que repete só a chamada de versículos.

### B4. Passar para o capítulo vizinho (US2.2, AC2.2.1 a AC2.2.3)
1. O rodapé do texto tem "Capítulo anterior" e "Próximo capítulo". O cabeçalho "<livro> <n>" e o rodapé aparecem assim que há capítulo no endereço, ainda que os versículos estejam carregando, com erro ou vazios; só a área dos versículos muda. Os dois botões ficam desativados enquanto a lista de capítulos do livro não carregou (ou deu erro), porque o vizinho vem dessa lista. Assim o botão clicado nunca sai da tela e o alvo do foco (passo 4) sempre existe.
2. A posição do capítulo aberto na lista de capítulos define o vizinho: anterior é o item antes, próximo é o item depois, na ordem numérica. A conta usa a lista da API, não "n - 1" e "n + 1", para tolerar lacunas. Números repetidos na lista de capítulos são reduzidos a um (primeira ocorrência) antes de ordenar e de calcular os vizinhos.
3. No primeiro capítulo da lista, "Capítulo anterior" fica desativado; no último, "Próximo capítulo" fica desativado. Com um só capítulo, os dois ficam desativados.
4. Ao clicar, o endereço passa ao capítulo vizinho do mesmo livro, o texto novo é carregado e o foco vai para o título do texto ("<livro> <n>"), que é programaticamente focável, para quem usa leitor de tela ou teclado (`interaction-spec`).
5. Se o capítulo do endereço não estiver na lista de capítulos (endereço editado à mão), os dois botões ficam desativados, e a leitura continua possível pela grade.

### B5. Recarregar, voltar e compartilhar (Q1)
1. Recarregar a página em `/biblia/<livro>/<n>` abre a mesma tela, recarregando as três listas (o endereço decide a escolha).
2. "Voltar" no navegador volta à escolha anterior e a tela segue o endereço; as colunas recarregam o que mudou.
3. Copiar o endereço e abri-lo em outra janela mostra o mesmo capítulo, sem login.
4. Um livro que não existe na API devolve lista vazia de capítulos e a tela mostra o estado vazio da coluna Capítulos; nada quebra.

### B6. Trocas rápidas e respostas atrasadas
1. Se a pessoa troca de livro ou de capítulo enquanto uma chamada anterior ainda está em andamento, a resposta atrasada é descartada: só vale a resposta da escolha atual do endereço. Um livro antigo nunca aparece sobre um livro novo. O mesmo contador vale para os avisos de demora (`loading` e `slow`) de uma chamada antiga: se a escolha mudou, o aviso é ignorado, para que a coluna não mostre "demorando" de uma chamada já substituída.
2. "Tentar de novo" repete a chamada da coluna, para a escolha atual.

## Telas e transições

| Tela | Acesso | Vai para |
|---|---|---|
| T5 Bíblia (`/biblia`, `/biblia/<livro>`, `/biblia/<livro>/<n>`) | aberta (com ou sem login) | menu (qualquer item); a própria T5 pelos botões e colunas |

O item "Bíblia" do menu continua marcado como página atual em todos os subcaminhos. Qualquer outro endereço desconhecido segue o redirecionamento geral para a página inicial, como na u1-conta.

## Cobertura dos critérios de aceite

| Critério | Onde |
|---|---|
| AC2.1.1 | B1; "Ordenação" (livros na ordem da API, Q2) |
| AC2.1.2 | B2; "Ordenação" (capítulos em ordem numérica) |
| AC2.1.3 | B3; "Ordenação" (versículos em ordem numérica, texto sem alteração) |
| AC2.1.4 | tabela de chamadas e B1 a B3 (erro com "Tentar de novo", vazio com texto próprio) |
| AC2.2.1 | B4, passos 1, 2 e 4 |
| AC2.2.2 | B4, passo 3 |
| AC2.2.3 | B4, passo 3 |

## Pontos em aberto

- Se `GET /bible/books` devolve a ordem tradicional: confirmado só na verificação com a API local; a decisão é aceitar a ordem da API e corrigir depois se não for (Q2).
- Permissão para publicar o texto bíblico: a API usa um arquivo de texto de uma tradução (`nvi.json`) que pode ter direitos autorais. Isso não muda este desenho, mas deve ser resolvido antes de publicar o site com o texto real.
- Texto exato das mensagens: ajustável na construção, sem mudar os fluxos.
