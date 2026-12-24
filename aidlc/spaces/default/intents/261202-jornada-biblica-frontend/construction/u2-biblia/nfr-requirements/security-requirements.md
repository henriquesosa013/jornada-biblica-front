# Requisitos de Segurança — u2-biblia

Base: `requirements` (NFR5), `functional-spec` de u2-biblia, `contract-summary` (contrato 2) e os requisitos de segurança da parte u1-conta, que valem para todo o site. Esta parte só lê, sem login: não tem senha, não tem token e não grava nada no navegador. Isso reduz o que se aplica, e a tabela abaixo diz o que vale e o que não.

## Sessão e token (NFR5)

Os requisitos NFR5.2 (token como única informação de sessão) e NFR5.4 (token apagado ao ser recusado) da u1-conta não se aplicam a esta parte: ela não grava nem usa o token, e nenhuma das três chamadas leva token que possa ser recusado.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.1 | Esta parte não manipula senha nem a grava; nenhum dado da Bíblia é guardado no armazenamento do navegador (o livro e o capítulo ficam só no endereço da página) | Teste: depois de abrir livros, capítulos e versículos, o armazenamento do navegador não ganha nenhuma chave nova |
| NFR5.3 | As três chamadas da Bíblia (`/bible/books`, `/bible/chapters`, `/bible/verses`) são enviadas sem cabeçalho de autorização, mesmo com uma pessoa logada: o token não precisa sair do navegador para ler a Bíblia | Teste com uma sessão ativa: as três chamadas saem sem o cabeçalho de autorização |
| NFR5.5 | Valem sem mudança as regras da u1-conta: só se chama a origem configurada e o site publicado só aceita API em HTTPS | Cobertura herdada (testes do ApiClient e da construção de publicação da u1-conta); nada novo a testar nesta parte |

## Proteção do conteúdo exibido (NFR5)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.6 | Livros, capítulos e o texto dos versículos vêm da API e são exibidos como texto, nunca como código; o texto do versículo aparece exatamente como veio | Teste com um versículo e um nome de livro contendo marcação (por exemplo `<b>x</b>`): aparecem literalmente; a regra de estilo que proíbe inserção de HTML bruto continua valendo para os arquivos novos |
| NFR5.7 | Nenhum recurso externo novo: fontes, estilos e scripts da tela vêm do pacote do projeto | A verificação de construção da u1-conta (`check:build`) continua passando sem referências externas |
| NFR5.8 | Esta parte não acrescenta dependências; o arquivo de travamento e a auditoria de vulnerabilidades continuam como estão | O arquivo de travamento não muda por causa desta parte; a auditoria do `verify` passa |
| NFR5.9 | O nome do livro e o número do capítulo lidos do endereço são tratados como entrada não confiável: o nome é codificado ao ir para a consulta e ao montar o link; o capítulo só vale se for inteiro positivo; um valor fora disso não chama a API de versículos | Testes com nome de livro contendo `&`, `/`, `?` e acentos, e com capítulo `abc`, `0`, `-1` e `1.5`: nenhuma chamada além das listas e nenhuma consulta alterada; testes com codificação percentual malformada no endereço (um `%` solto, `%E0%A4%A`) e com livro vazio: a tela não lança erro, trata o valor como livro desconhecido (estado vazio) e não chama a API de versículos |

## Ameaças consideradas

| Ameaça | Resposta |
|---|---|
| Texto vindo da API com marcação executável (XSS) | NFR5.6 |
| Endereço da página manipulado (`/biblia/<livro>/<capítulo>`) para forçar uma consulta diferente | NFR5.9 |
| Vazamento do token ao ler a Bíblia | NFR5.3: a leitura é feita sem token |
| Direitos autorais do texto bíblico | Não é ameaça de segurança, mas é risco do projeto: a API usa um arquivo de uma tradução (`nvi.json`) que pode ter direitos; ver pontos em aberto |

## Pontos em aberto

- Permissão para publicar o texto da tradução usada pela API (risco já registrado; não muda estes requisitos).
- O contrato diz que livro ou capítulo inexistente devolve lista vazia; se a API devolver erro nesses casos, o comportamento fica como `unexpected` (mensagem de erro comum), sem quebrar a tela.
