# Histórias de Usuário — Front-end da Jornada Bíblica

Base: `requirements` (IDs `FR` e `NFR`), `team-practices`, `personas.md` e `user-stories-questions.md`. "Suposição" marca o que ninguém decidiu.

## Resumo

| ID | História | Prioridade | Depende de | Requisitos |
|---|---|---|---|---|
| US1.1 | Criar conta | Must Have | FR7.1 na API | FR2.1, FR2.2, FR2.3, FR7.1 |
| US1.2 | Entrar e sair | Must Have | FR7.1 na API | FR2.4, FR2.5, FR2.6 |
| US1.3 | Voltar depois de o login expirar | Must Have | US1.2 | FR2.7 |
| US1.4 | Achar o caminho pela página inicial e pelo menu | Must Have | nenhuma | FR1.1, FR1.2 |
| US2.1 | Ler um capítulo sem conta | Must Have | FR7.1 na API | FR3.1, FR3.2, FR3.3, FR3.5 |
| US2.2 | Passar para o capítulo vizinho | Must Have | US2.1 | FR3.4 |
| US3.1 | Responder uma pergunta e ver a certa | Must Have | US1.2, FR7.2 na API | FR2.8, FR4.1, FR4.2, FR4.3, FR7.2 |
| US3.2 | Ver o resultado da rodada | Must Have | US3.1 | FR4.4, FR4.6 |
| US3.3 | Não receber pergunta repetida | Must Have | US3.1, FR7.3 na API | FR4.5, FR7.3 |
| US3.4 | Não perder a resposta numa falha | Must Have | US3.1 | FR4.7 |
| US4.1 | Ver um versículo na página inicial | Could Have | US1.4 | FR5.1 |
| US5.1 | Ver o próprio perfil | Could Have | US1.2 | FR6.1 |

A primeira fatia é US1.1 e US1.2, contra a API local e a publicada (`team-practices`). As mudanças na API são feitas em uma cópia local do repositório `jornada-biblica-api`, com ajuda.

## Conta e navegação

### US1.1 Criar conta

Como visitante, quero criar uma conta, para poder jogar o quiz.

- **AC1.1.1** Dado que preenchi nome, e-mail novo e senha, quando envio, então a conta é criada e vejo a tela Entrar com o e-mail preenchido e o aviso de conta criada.
- **AC1.1.2** Dado um campo vazio ou um e-mail mal formado, quando envio, então nada é enviado à API e o campo é apontado em texto.
- **AC1.1.3** Dado um e-mail que já tem conta, quando envio, então vejo que o e-mail já está cadastrado, com nome e e-mail mantidos.
- **AC1.1.4** Dado que a API não responde, quando envio, então vejo o carregando em até 1 s, o aviso de demora após 5 s e o erro com "Tentar de novo" após 60 s (limites são suposição), sem criar duas contas por cliques repetidos.
- **AC1.1.5** Dado o front-end rodando no endereço local ou no publicado, quando envio o cadastro, então o navegador consegue chamar a API.

### US1.2 Entrar e sair

Como jogador, quero entrar e sair da minha conta, para usar o quiz com a minha pontuação.

- **AC1.2.1** Dado e-mail e senha corretos, quando entro, então vejo a página inicial já como pessoa logada.
- **AC1.2.2** Dado e-mail inexistente ou senha errada, quando entro, então vejo "E-mail ou senha incorretos" (suposição: sem dizer qual) e o e-mail é mantido.
- **AC1.2.3** Dado que entrei, quando recarrego ou reabro o navegador antes de o login expirar, então continuo logado (suposição).
- **AC1.2.4** Dado que cliquei em "Sair", quando uso o botão voltar ou abro o quiz, então o login é pedido de novo.
- **AC1.2.5** Dado que entrei, quando inspeciono o que o navegador guarda, então não há senha armazenada.

### US1.3 Voltar depois de o login expirar

Como jogador, quero ser levado de volta ao ponto onde estava, para não me perder quando o login expira.

- **AC1.3.1** Dado um login expirado (a API recusa com erro de token, ou 401), quando faço uma ação que exige conta, então a tela pede novo login com uma explicação.
- **AC1.3.2** Dado que entrei de novo, quando o login é aceito, então volto à tela em que estava.
- **AC1.3.3** Dado que estava no quiz, quando volto, então começa uma rodada nova e as respostas já enviadas continuam valendo.
- **AC1.3.4** Dado que a API recusa porque a pergunta já foi respondida, quando recebo essa recusa, então o login não é pedido.

### US1.4 Achar o caminho pela página inicial e pelo menu

Como visitante, quero entender o que o site faz e chegar a cada área, para escolher por onde começar.

- **AC1.4.1** Dado que não estou logado, quando abro o site, então a página inicial oferece criar conta, entrar e ler a Bíblia, e "Começar agora" abre o cadastro.
- **AC1.4.2** Dado que estou logado, quando vejo a página inicial, então ela oferece ler a Bíblia e jogar o quiz no lugar de criar conta e entrar (suposição).
- **AC1.4.3** Dado qualquer tela, quando olho o topo, então o menu está visível com a área atual destacada, e o nome do site leva à página inicial.
- **AC1.4.4** Dado que uso só o teclado, quando percorro o menu e os formulários, então alcanço tudo com foco visível, e todo campo tem rótulo.

## Bíblia

### US2.1 Ler um capítulo sem conta

Como visitante, quero escolher um livro e um capítulo e ler, para consultar a Bíblia sem me cadastrar.

- **AC2.1.1** Dado que não estou logado, quando abro a Bíblia, então vejo os livros na ordem tradicional (suposição).
- **AC2.1.2** Dado que escolhi um livro, quando ele carrega, então vejo os capítulos em ordem numérica.
- **AC2.1.3** Dado que escolhi um capítulo, quando ele carrega, então vejo cada versículo com número e texto, em ordem numérica e sem alteração.
- **AC2.1.4** Dado que a API falha ou não devolve dados, quando a lista carrega, então vejo um texto próprio de erro ou de vazio, com "Tentar de novo" no erro.

### US2.2 Passar para o capítulo vizinho

Como visitante, quero ir ao capítulo anterior ou ao próximo, para continuar a leitura sem voltar à lista.

- **AC2.2.1** Dado um capítulo do meio, quando clico em "Próximo" ou "Anterior", então vejo o capítulo vizinho do mesmo livro.
- **AC2.2.2** Dado o primeiro capítulo, quando olho os botões, então "Anterior" está desativado.
- **AC2.2.3** Dado o último capítulo, quando olho os botões, então "Próximo" está desativado.

## Quiz

### US3.1 Responder uma pergunta e ver a certa

Como jogador, quero responder uma pergunta por vez e ver se acertei, para aprender enquanto jogo.

- **AC3.1.1** Dado que não estou logado, quando abro o quiz, então o login é pedido e, depois dele, chego ao quiz.
- **AC3.1.2** Dado que abri o quiz, quando a rodada carrega, então vejo uma pergunta, quatro alternativas e "Pergunta 1 de N", com N até 3.
- **AC3.1.3** Dado que não escolhi alternativa, quando olho "Responder", então está desativado.
- **AC3.1.4** Dado que escolhi, quando clico duas vezes em "Responder", então uma só resposta é enviada.
- **AC3.1.5** Dado que acertei, quando o retorno chega, então vejo "Certo" com ícone e texto.
- **AC3.1.6** Dado que errei, quando o retorno chega, então vejo "Errado" com ícone e texto e a alternativa certa.

### US3.2 Ver o resultado da rodada

Como jogador, quero ver quanto acertei e minha pontuação, para acompanhar meu progresso.

- **AC3.2.1** Dado que respondi a última pergunta, quando avanço, então vejo "Você acertou X de N" e a pontuação total da conta.
- **AC3.2.2** Dado o fim da rodada, quando clico em "Jogar de novo", então uma nova rodada começa.
- **AC3.2.3** Dado que saí no meio da rodada, quando volto, então as respostas enviadas continuam contando na pontuação e as não enviadas não contam.

### US3.3 Não receber pergunta repetida

Como jogador, quero receber só perguntas novas, para que cada rodada valha a pena.

- **AC3.3.1** Dado que já respondi algumas perguntas, quando peço uma rodada, então nenhuma delas aparece.
- **AC3.3.2** Dado que restam menos de 3 perguntas novas, quando peço uma rodada, então ela traz só as que restam e o contador mostra esse número.
- **AC3.3.3** Dado que respondi todas, quando abro o quiz, então vejo uma mensagem de que não há mais perguntas, com caminho para a Bíblia.

### US3.4 Não perder a resposta numa falha

Como jogador, quero tentar de novo quando o envio falha, para não perder o ponto por causa da conexão.

- **AC3.4.1** Dado que o envio falhou, quando vejo o erro, então a alternativa escolhida continua marcada e há "Tentar de novo".
- **AC3.4.2** Dado que a resposta já tinha sido gravada, quando tento de novo e a API diz que já foi respondida, então vejo o aviso, a pergunta fica fora de "X de N" (suposição) e sigo para a próxima.

## Depois do núcleo

### US4.1 Ver um versículo na página inicial

Como visitante, quero ver um versículo ao abrir o site, para ter algo para ler de imediato.

- **AC4.1.1** Dado que abri a página inicial, quando o versículo carrega, então vejo texto, livro, capítulo e número.
- **AC4.1.2** Dado que ele falha ao carregar, quando uso a página, então o restante funciona normalmente.

### US5.1 Ver o próprio perfil

Como jogador, quero ver meus dados e pontuação, para conferir minha conta.

- **AC5.1.1** Dado que estou logado, quando abro "Perfil" no menu, então vejo nome, e-mail e pontuação.
- **AC5.1.2** Dado que não estou logado, quando olho o menu, então "Perfil" não aparece.

## Notas INVEST

- Cada história pode ser testada sozinha com uma conta de teste já criada, mesmo quando a coluna "Depende de" indica ordem de construção.
- US3.1, US3.3 e US1.1 dependem de mudanças na API; elas precisam estar prontas antes ou junto.
- Todas cabem em poucos dias de trabalho no ritmo informado (suposição).
