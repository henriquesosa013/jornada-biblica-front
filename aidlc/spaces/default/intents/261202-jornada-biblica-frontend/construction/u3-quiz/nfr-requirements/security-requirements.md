# Requisitos de Segurança — u3-quiz

Base: `requirements` (NFR5), `functional-spec` de u3-quiz, `contract-summary` (contratos 1, 3 e 4) e os requisitos de segurança da parte u1-conta, que valem para todo o site. Diferente da Bíblia, o quiz exige login: as três chamadas levam o token. A parte não guarda o token, não manipula senha e não grava nada no navegador; o token continua sob a guarda do SessionStore e do ApiClient da u1-conta. Não houve pergunta a você.

## Sessão e token (NFR5)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.1 | Esta parte não manipula senha; nenhuma informação do quiz (perguntas, escolhas, respostas, pontuação) é gravada no armazenamento do navegador, em log nem em mensagem de erro | Teste: depois de uma rodada completa, o armazenamento do navegador só tem a chave do token (a mesma de antes); nenhum `console` com dados da rodada |
| NFR5.2 | O token continua sendo a única informação de sessão guardada, e só o SessionStore a toca; a parte não lê nem copia o token | Teste de código: nenhum arquivo de `src/quiz/` (fora dos testes) menciona `sessionStore`, `localStorage` ou `sessionStorage`; as três chamadas usam o ApiClient com `auth: true` |
| NFR5.3 | O token só vai nas três chamadas do quiz e só para o endereço da API configurado; qualquer outra origem é recusada pelo ApiClient antes de enviar | Teste com as três chamadas: cabeçalho de autorização presente e com o token da sessão; cobertura herdada do teste de origem do ApiClient |
| NFR5.4 | Quando o token é recusado em qualquer chamada, a sessão termina na hora, a pessoa vai para Entrar com o aviso e volta a `/quiz` com uma rodada nova; a tela do quiz não mostra erro próprio nem avança, não conta a pergunta e descarta o que ainda estiver pendente | Teste com 401 (e com 400 "erro no token") em cada fase: a rota vira Entrar com o aviso e nenhuma mensagem de erro do quiz aparece; depois do login, o quiz abre com uma rodada nova |
| NFR5.5 | Valem sem mudança as regras da u1-conta: só se chama a origem configurada e o site publicado só aceita API em HTTPS | Cobertura herdada; nada novo a testar nesta parte |

## Proteção do conteúdo exibido (NFR5)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.6 | Texto da pergunta, das alternativas, mensagens da API e o valor da pontuação são exibidos como texto, nunca como código; o texto de uma alternativa certa também | Teste com pergunta e alternativas contendo marcação (`<b>x</b>`): aparece literal; regra de estilo `react/no-danger` continua valendo para os arquivos novos |
| NFR5.7 | Nenhum recurso externo novo: ícones e estilos do quiz vêm do pacote do projeto; a barra de progresso é o elemento nativo `<progress>` | `check:build` da u1-conta continua passando; verificação manual sem violação de política de conteúdo contra a construção |
| NFR5.8 | Esta parte não acrescenta dependências; o arquivo de travamento e a auditoria seguem como estão | O arquivo de travamento não muda por causa desta parte; a auditoria do `verify` passa |
| NFR5.9 | O que a tela envia no corpo da resposta vem só de dados recebidos da API e da escolha por clique: `questionid` é o identificador recebido na lista (nunca digitado nem lido do endereço) e `answer` é um índice inteiro dentro da lista de alternativas daquela pergunta; um valor fora disso não é enviado | Testes: o corpo enviado traz exatamente o identificador recebido e o índice da alternativa clicada; não existe caminho de código que envie índice fora do intervalo |
| NFR5.10 | Uma pergunta é enviada no máximo uma vez por clique do usuário e nunca em duplicidade por clique repetido, tecla repetida ou nova montagem da tela; não há repetição automática de chamada que grava | Mesmos testes de NFR1.4 (uma só chamada `POST` por clique, com e sem `Enter` repetido, e em modo estrito do React) |

## Ameaças consideradas

| Ameaça | Resposta |
|---|---|
| Marcação executável em texto vindo da API (XSS) | NFR5.6, com NFR5.7 e a política de conteúdo como barreiras |
| Resposta enviada duas vezes por clique duplo ou repetição de tecla (pontuação em duplicidade ou perda de ponto) | NFR1.4 e NFR5.10; a API ainda recusa a repetida |
| Vazamento do token | NFR5.2 e NFR5.3 |
| Sessão que continua depois de recusada | NFR5.4 |
| Trapaça por alterar o navegador (descobrir a certa antes de responder) | Fora desta parte: a API não devolve a certa na lista de perguntas e só a informa depois de gravar a resposta (FR7.2); o front-end só mostra o que recebe |
| Direitos autorais do texto bíblico | Não se aplica ao quiz, mas as perguntas citam livro e capítulo; ver pontos em aberto da Bíblia |

## Pontos em aberto

- Validade do token, definida pela API (como na u1-conta).
- A proteção contra trapaça depende da API (FR7.2 e FR7.3 ainda são tarefa à parte).
