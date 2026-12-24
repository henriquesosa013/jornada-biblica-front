# Requisitos — Front-end da Jornada Bíblica

Base: `intent-statement`, `scope-document`, `team-practices`, as respostas em `requirements-analysis-questions.md` (citadas como Q1 a Q8) e a leitura do código da API `jornada-biblica-api` (citada como "API"). Itens que ninguém decidiu aparecem como "suposição".

## Análise da intenção

O objetivo é dar à API Jornada Bíblica uma interface web mais fácil de usar, como projeto pessoal e de portfólio (`intent-statement`). A primeira versão é para jogadores, em computador (`scope-document`).

Critério de sucesso verificável: contra a API publicada, uma pessoa nova cria conta, entra, abre um capítulo da Bíblia e conclui uma rodada de quiz vendo o resultado e a pontuação.

## Requisitos funcionais

### FR1. Apresentação e navegação (Must Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR1.1 | A página inicial apresenta o jogo e leva a criar conta, entrar e ler a Bíblia | Cada um dos três destinos abre com um clique; "Começar agora" abre o cadastro | `scope-document`, Q4 |
| FR1.2 | Um menu fica sempre visível no topo | Logada, a pessoa vê Bíblia, Quiz e Sair; sem login, vê Bíblia, Entrar e Criar conta; a área atual aparece destacada | Q5, Q4 |

### FR2. Conta e sessão (Must Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR2.1 | Criar conta com nome, e-mail e senha | Com campo vazio ou e-mail mal formado, nada é enviado e o campo é apontado em texto | `scope-document`, API |
| FR2.2 | Tratar e-mail já cadastrado | A tela informa que o e-mail já tem conta e mantém nome e e-mail digitados | API |
| FR2.3 | Depois de criar a conta, levar à tela Entrar | O e-mail aparece preenchido e há aviso de conta criada | API (o cadastro não devolve sessão) |
| FR2.4 | Entrar com e-mail e senha | Dados corretos abrem a área logada; dados errados mostram "E-mail ou senha incorretos", sem dizer qual dos dois (suposição) | `scope-document`, API |
| FR2.5 | Sair | Após "Sair", abrir o quiz volta a exigir login, mesmo usando o botão voltar do navegador | Q5 |
| FR2.6 | Manter a pessoa conectada entre visitas até o login expirar (suposição) | Recarregar ou reabrir o navegador antes de expirar não pede login | Q3 |
| FR2.7 | Tratar login expirado ou inválido | Ao receber a recusa da API, a tela pede novo login e, depois dele, volta à mesma tela | Q3 |
| FR2.8 | Pedir login a quem tenta abrir o quiz sem conta | Depois de entrar, a pessoa chega ao quiz | API (quiz exige login) |

### FR3. Leitura da Bíblia, aberta sem login (Must Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR3.1 | Listar os livros e permitir escolher um | A lista abre sem login, na ordem tradicional da Bíblia (suposição) | `scope-document`, Q4, API |
| FR3.2 | Listar os capítulos do livro escolhido | Os capítulos aparecem em ordem numérica | API |
| FR3.3 | Mostrar os versículos do capítulo escolhido | Cada versículo aparece com número e texto, em ordem numérica, sem alteração do texto | `scope-document`, API |
| FR3.4 | Ir ao capítulo anterior ou ao próximo | No primeiro capítulo "Anterior" fica desativado e no último "Próximo" fica desativado (suposição: não muda de livro) | rascunhos de tela |
| FR3.5 | Mostrar estados de carregando, vazio e erro | Cada estado tem texto próprio; o de erro oferece "Tentar de novo" | rascunhos de tela |

### FR4. Quiz e pontuação (Must Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR4.1 | Uma rodada tem até 3 perguntas, uma por tela, com 4 alternativas | A tela mostra "Pergunta n de N" conforme o número recebido | API, `scope-document` |
| FR4.2 | Responder uma vez por pergunta | "Responder" só ativa com uma alternativa escolhida; clicar duas vezes envia uma só resposta | API |
| FR4.3 | Mostrar o resultado logo após responder | Aparece "Certo" ou "Errado" com ícone e texto e, ao errar, o texto da alternativa certa | Q2, rascunhos de tela |
| FR4.4 | Encerrar a rodada com o resultado | A tela mostra quantas acertou de quantas e a pontuação total da conta, com "Jogar de novo" | `scope-document`, API |
| FR4.5 | Avisar quando não houver mais perguntas | Sem perguntas disponíveis, aparece uma mensagem própria, sem tela vazia | Q8 |
| FR4.6 | Tratar rodada interrompida | Respostas já enviadas continuam valendo; perguntas não respondidas não contam e podem voltar em outra rodada | API (cada resposta é gravada na hora) |
| FR4.7 | Tratar falha ao enviar a resposta | A escolha é mantida e há "Tentar de novo"; se a API disser que já foi respondida, a tela avisa e segue para a próxima | API |

### FR5. Versículo do dia (Could Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR5.1 | Mostrar um versículo na página inicial | Aparecem texto, livro, capítulo e número; se falhar, o restante da página continua funcionando. A API sorteia um novo a cada chamada | `scope-document`, API |

### FR6. Perfil (Could Have)

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR6.1 | Mostrar o próprio perfil | Logada, a pessoa vê nome, e-mail e pontuação | `scope-document`, API |

### FR7. Mudanças necessárias na API (Must Have)

Estas mudanças são feitas no repositório `jornada-biblica-api`, não no front-end.

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| FR7.1 | Permitir que o navegador chame a API (CORS) | Chamadas feitas do endereço local e do endereço publicado do front-end funcionam; de outros endereços, não | API (hoje não há essa configuração) |
| FR7.2 | Devolver a alternativa certa depois de registrar a resposta | A resposta informa se acertou e qual era a certa; a lista de perguntas continua sem essa informação | Q2 |
| FR7.3 | Sortear só perguntas ainda não respondidas pela pessoa | A rodada nunca traz pergunta já respondida; traz até 3, ou nenhuma quando acabarem | Q8 |

## Requisitos não funcionais

| ID | Requisito | Critério de aceite | Fonte |
|---|---|---|---|
| NFR1 | Retorno visual em chamadas à API | Indicador de carregando em até 1 s; após 5 s, mensagem de que a conexão está demorando; após 60 s, erro com "Tentar de novo" (limites são suposição) | Q6, rascunhos de tela |
| NFR2 | Navegadores | Funciona nas duas últimas versões de Chrome, Edge e Firefox ("duas últimas" é suposição) | Q7 |
| NFR3 | Telas de computador | Sem rolagem horizontal a partir de 1024 px de largura (limite é suposição) | `scope-document`, rascunhos de tela |
| NFR4 | Acessibilidade básica | Contraste de texto de pelo menos 4,5:1; todas as ações pelo teclado com foco visível; todo campo com rótulo | rascunhos de tela |
| NFR5 | Segurança no navegador | A senha não é guardada nem registrada; o token só é enviado ao endereço da API configurado; textos vindos da API são exibidos como texto, nunca como código; o site publicado usa HTTPS | padrão de segurança para o fluxo de login (suposição) |
| NFR6 | Configuração | O endereço da API vem de variável de ambiente, sem estar fixo no código; se faltar, a publicação falha com mensagem clara | `team-practices` |
| NFR7 | Testes e estilo | Cobertura de linhas de pelo menos 80%, testes automáticos antes de integrar, e falha na verificação de estilo bloqueia a integração | `team-practices` |
| NFR8 | Publicação | Automática a cada integração em `master`, em um único ambiente público e gratuito | `team-practices` |

## Restrições

- Uma pessoa constrói, algumas horas por dia, com pouca experiência em front-end (`intent-statement`, `scope-document`).
- Publicação gratuita; não há orçamento de hospedagem definido (`team-practices`).
- A API existente é a única fonte de dados (`intent-statement`).

## Suposições

- Interface em português, porque o pedido e o conteúdo da API estão em português.
- As suposições marcadas nas tabelas (FR2.4, FR2.6, FR3.1, FR3.4, NFR1, NFR2, NFR3 e NFR5) valem até você corrigir.
- Projeto de estudo, sem usuários reais além de você e de testadores, portanto sem exigência formal de privacidade (`scope-document`).

## Fora de escopo

- Ranking, administração e relatórios, recursos sociais (feed, conexões, batalhas), uploads, anúncios, notificações e FAC (`scope-document`).
- Layout para celular.
- Recuperação de senha e edição de perfil: a API não oferece.
- Monitoramento e métricas de uso.

## Dependências

- O quiz e qualquer uso pelo navegador dependem de FR7.1 a FR7.3 estarem prontos na API, local e publicada.

## Questões em aberto

- Como as mudanças da API (FR7) entram no trabalho: dentro deste fluxo ou feitas por você, à parte.
- Quanto tempo de espera é aceitável na primeira chamada à API publicada (Q6).
- O arquivo de carga da Bíblia na API se chama `nvi.json`. Se o texto for a Nova Versão Internacional, ele tem direitos autorais; vale confirmar a permissão antes de publicar o site.
- A API responde 400, e não 401, a um login expirado; o front-end trata os dois, mas corrigir na API deixaria o comportamento mais claro.
- Serviço de hospedagem e ferramentas de front-end, teste e estilo (`team-practices`).
