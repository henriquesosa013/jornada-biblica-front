# Componentes de Tela — u2-biblia

Base: `functional-spec.md`, `components` (BibleArea), `mockups` (T5), `interaction-spec`, `design-system-mapping` e `accessibility-checklist`, mais a base da u1-conta (ApiClient, SharedUi e o registro de áreas). Descrição em termos de componentes, sem escolha de tecnologia nova.

## Hierarquia

```
Área Bíblia (rota /biblia e subcaminhos)
  |-- Título "Bíblia" (título principal da página)
  |-- Coluna Livros (~25%)
  |     |-- EstadoDaChamada (livros)
  |     |-- lista rolável de livros
  |-- Coluna Capítulos (~15%)
  |     |-- EstadoDaChamada (capítulos)
  |     |-- grade de botões numerados
  |-- Coluna Texto (restante)
        |-- EstadoDaChamada (versículos)
        |-- cabeçalho "<livro> <n>" (recebe o foco ao trocar de capítulo)
        |-- versículos
        |-- Navegação de capítulo ("Capítulo anterior", "Próximo capítulo")
```

Reusa `EstadoDaChamada` e `AvisoNaTela` da base compartilhada. Não cria componente de tela novo fora da área.

## Componentes

### Área Bíblia
- **Entradas**: o livro e o capítulo lidos do endereço; o ApiClient.
- **Estado**: um estado por coluna (`idle`, `loading`, `slow`, `error`, `empty`, `ready`), mais as três listas carregadas. Um contador de chamadas por coluna descarta respostas atrasadas (B6 do `functional-spec`).
- **Interação**: escolher livro ou capítulo altera o endereço, e a tela reage ao endereço; "Tentar de novo" repete a chamada da coluna.
- **Acessibilidade**: um título principal ("Bíblia"); cada coluna é uma região com nome ("Livros", "Capítulos", "Texto do capítulo").

### Coluna Livros
- **Entradas**: lista de livros, livro atual, estado da chamada.
- **Estados**: carregando, demora, erro, vazio ("Nenhum livro encontrado."), lista.
- **Interação**: item do livro como botão; o escolhido fica em azul com marca (não só cor); a lista rola dentro da coluna e a página não cresce.
- **Teclado**: Tab entra na coluna e percorre os itens; Enter ou Espaço escolhe.
- **Acessibilidade**: nome da lista "Livros"; item atual marcado com `aria-current="true"`.

### Coluna Capítulos
- **Entradas**: lista de capítulos do livro, capítulo atual, estado da chamada.
- **Estados**: "Escolha um livro para começar." (sem livro), carregando, demora, erro, vazio ("Nenhum capítulo encontrado para este livro."), grade.
- **Interação**: botões numerados em grade; o escolhido fica marcado com marca e cor.
- **Teclado**: Tab percorre os botões; Enter ou Espaço escolhe.
- **Acessibilidade**: nome do grupo "Capítulos"; cada botão tem o nome "Capítulo <n>"; atual com `aria-current="true"`.

### Coluna Texto
- **Entradas**: livro, capítulo, versículos ordenados, estado da chamada, lista de capítulos (para os vizinhos).
- **Estados**: "Escolha um capítulo." (sem capítulo); com capítulo no endereço, o cabeçalho e o rodapé ficam sempre visíveis e a área dos versículos mostra carregando, demora, erro com "Tentar de novo", vazio ("Nenhum versículo encontrado para este capítulo.") ou o texto.
- **Conteúdo**: cabeçalho "<livro> <n>"; cada versículo com o número em destaque pequeno e o texto, em largura de leitura de até 70 caracteres. O texto entra como texto simples (sem HTML) e sem alteração.
- **Foco**: ao trocar de capítulo pelos botões do rodapé, o foco vai para o cabeçalho "<livro> <n>" (focável por programa, fora da ordem de Tab).
- **Acessibilidade**: cabeçalho como título de seção; o número do versículo faz parte da leitura em ordem ("1 No princípio...").

### Navegação de capítulo
- **Entradas**: capítulo atual e lista de capítulos do livro.
- **Estados**: "Capítulo anterior" desativado no primeiro; "Próximo capítulo" desativado no último; os dois desativados com um só capítulo ou com capítulo fora da lista; não aparece sem capítulo aberto.
- **Interação**: clique altera o endereço para o capítulo vizinho e leva o foco ao cabeçalho do texto.
- **Acessibilidade**: botões nativos; o estado desativado é anunciado; rótulo visível.

## Integração com a API

| Ação | Chamada | Resultado tratado |
|---|---|---|
| Abrir a Bíblia | `GET /bible/books` | ready, empty, `unavailable`, `unexpected` |
| Escolher livro | `GET /bible/chapters?book=<livro>` | ready, empty, `unavailable`, `unexpected` |
| Escolher capítulo | `GET /bible/verses?book=<livro>&chapter=<n>` | ready, empty, `unavailable`, `unexpected` |

Todas abertas, sem token. Nenhum `session-expired` é esperado; se o ApiClient devolver algo fora da tabela, a coluna mostra o erro comum.

## Pontos de encaixe

- O registro de áreas da u1-conta (`src/app/areas.js`) troca o componente da Bíblia pelo da área nova e ganha o campo opcional `routePath` (`/biblia/*`): o `AppShell` usa `routePath` como rota quando existe, e o `NavBar` continua usando `path` (`/biblia`) como link do menu. É uma mudança pequena e compatível nesses dois arquivos da u1-conta; as demais áreas não mudam de comportamento. A rota única com curinga evita remontar a área ao trocar de livro ou de capítulo.
- A página inicial (T1) já tem o botão "Ler a Bíblia" que leva a `/biblia`; ele continua valendo.

## Acessibilidade e responsividade

- Layout de computador a partir de 1024 px, sem rolagem horizontal da página; cada coluna rola por dentro quando a lista é maior que a tela.
- Contraste de pelo menos 4,5:1 e foco visível em todos os itens, botões e no cabeçalho do texto.
- Nenhuma informação só por cor: o item escolhido tem marca e sublinhado ou ícone além da cor.
- Em 1440 px ou mais, o conteúdo fica limitado a 1140 px e centralizado, como no tema da u1-conta.
