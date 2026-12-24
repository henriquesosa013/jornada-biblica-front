# Especificação Funcional — u3-quiz

Base: `unit-of-work` (U3), `unit-of-work-story-map`, `stories` (US3.1 a US3.4), `requirements` (FR4, FR2.8, FR7.2, FR7.3), `components` (QuizArea), `contract-summary` (contratos 1, 3 e 4), `mockups` (T6 e T7), `interaction-spec` e `functional-design-questions.md` (Q1: pergunta já respondida fica fora da conta; Q2: texto quando nenhuma pergunta contou). Esta parte é do tipo `ui`: não tem entidades próprias nem regras numeradas; este documento é a fonte de verdade dos fluxos, dos estados e das telas.

## Escopo

- O quiz inteiro, para quem está logada: abrir uma rodada de até 3 perguntas, responder uma por vez, ver na hora se acertou e qual era a certa, ver o resultado da rodada com a pontuação total, jogar de novo, e tratar as falhas.
- Substitui a tela provisória do Quiz (`QuizProvisorio`) sem mudar a rota (`/quiz`) nem o item de menu; a tela já é protegida por login pela base da u1-conta.
- Usa as três rotas da API que exigem login: `GET /questions`, `POST /questions/answer` e `GET /users/me` (só o campo `score`).
- Fora: perfil completo (u4-extras), versículo do dia, ranking, histórico de rodadas, tempo por pergunta, as chamadas da API que ainda são tarefa à parte (as mudanças FR7.1 a FR7.3 na API são pré-requisito, ver pontos em aberto).

## Dados que a parte maneja

| Dado | Dono | Onde vive | Observação |
|---|---|---|---|
| Rodada: lista de perguntas recebidas (identificador, texto, alternativas) | QuizArea | memória da tela | só memória; recarregar a página ou sair da tela começa uma rodada nova (F6 da u1-conta, AC1.3.3) |
| Posição da pergunta atual | QuizArea | memória da tela | "Pergunta n de N" |
| Alternativa escolhida e fase da pergunta | QuizArea | memória da tela | fases: `escolhendo`, `enviando`, `respondida`, `falhou`, `ja-respondida` |
| Resultado de cada pergunta | QuizArea | memória da tela | `acertou`, `errou` (com a alternativa certa) ou `fora-da-conta` |
| Pontuação total da conta | API (`/users/me`) | memória da tela | lida só quando o resultado da rodada aparece; nada é guardado no navegador |

Nada é gravado no armazenamento do navegador, e o token é o do SessionStore da u1-conta, anexado pelo ApiClient.

## Resultado das chamadas à API (ApiClient)

Todas as três levam token (`auth: true`), com os avisos de 1 s e 5 s e o limite de 60 s da u1-conta (NFR1). O ApiClient não repete sozinho nenhuma chamada que grava dados (contrato).

| Chamada | Resposta da API | Resultado na tela |
|---|---|---|
| `GET /questions` | 200 com lista de 1 a 3 perguntas | rodada começa |
| `GET /questions` | 200 com lista maior que 3 | só as 3 primeiras entram na rodada ("N" é no máximo 3, AC3.1.2) |
| `GET /questions` | 200 com lista vazia | tela "sem perguntas novas" (AC3.3.3) |
| `GET /questions` | 200 com corpo fora do formato (pergunta sem identificador, sem texto ou com menos de 2 alternativas) | trata a resposta inteira como `unexpected`: erro com "Tentar de novo" |
| `POST /questions/answer` | 200 com `iscorrect` verdadeiro | `acertou` |
| `POST /questions/answer` | 200 com `iscorrect` falso e `correctAnswer` inteiro que existe nas alternativas | `errou`, mostrando o texto da alternativa certa |
| `POST /questions/answer` | 200 com `iscorrect` falso e sem `correctAnswer` (API ainda sem a mudança FR7.2), ou com `correctAnswer` que não é inteiro ou que não existe nas alternativas | `errou`, mostrando só "Errado." sem a alternativa certa e sem marcar nenhuma como certa |
| `POST /questions/answer` | 200 sem `iscorrect` booleano | `unexpected`: a pergunta vai para a fase `falhou` |
| `POST /questions/answer` | 400 "você já respondeu essa pergunta" (`already-answered`) | fase `ja-respondida`, fora da conta (Q1) |
| `POST /questions/answer` | `unavailable` ou `unexpected` (inclui 400 de outro texto, como pergunta inexistente) | fase `falhou`: escolha mantida e "Tentar de novo" |
| `GET /users/me` | 200 com `score` inteiro | "Pontuação total: <score>" |
| `GET /users/me` | `unavailable` ou `unexpected`, ou `score` que não é inteiro | a linha da pontuação vira o erro comum com "Tentar de novo"; o acerto continua visível |
| qualquer uma | 401 ou 400 "erro no token" (`session-expired`) | a base da u1-conta encerra a sessão, leva a Entrar com o aviso e, depois do login, volta a `/quiz` com uma rodada nova (F6 da u1-conta). Nas fases `carregando`, `enviando` e no pedido de pontuação a tela trata `session-expired` como "nada a mostrar": não pisca o erro comum, não conta a pergunta e não avança, porque a base já está trocando de tela (o ApiClient também devolve `session-expired` quando aborta chamadas ao fim da sessão) |

## Máquina de estados da tela

A tela tem duas fases de rodada e, dentro da fase de jogo, as fases da pergunta atual.

| Fase da rodada | Evento | Próxima fase |
|---|---|---|
| (abrir `/quiz`, sessão ativa) | `GET /questions` começa | `carregando` |
| `carregando` | lista de 1 a 3 perguntas | `jogando`, pergunta 1 |
| `carregando` | lista vazia | `sem-perguntas` |
| `carregando` | falha | `erro-rodada` (com "Tentar de novo") |
| `jogando` | última pergunta resolvida e "Ver resultado" | `resultado` |
| `resultado` | "Jogar de novo" | `carregando` |
| `sem-perguntas` | "Ir para a Bíblia" | sai da tela (vai a `/biblia`) |
| `resultado` | "Voltar ao início" | sai da tela (vai a `/`) |

| Fase da pergunta | Evento | Próxima fase |
|---|---|---|
| `escolhendo` | escolhe uma alternativa | `escolhendo` com escolha (botão "Responder" ativo) |
| `escolhendo` com escolha | "Responder" | `enviando` (alternativas travadas, botão com indicador) |
| `enviando` | acertou ou errou | `respondida` |
| `enviando` | `already-answered` | `ja-respondida` |
| `enviando` | `unavailable` ou `unexpected` | `falhou` (escolha mantida) |
| `falhou` | "Tentar de novo" | `enviando` (mesma escolha, uma só chamada) |
| `respondida`, `ja-respondida` | "Próxima pergunta" ou "Ver resultado" | pergunta seguinte em `escolhendo`, ou rodada em `resultado` |

## Fluxos

### Q1. Abrir o quiz (US3.1, US3.3; AC3.1.1, AC3.1.2, AC3.3.1, AC3.3.2, AC3.3.3)
1. Sem sessão, a base da u1-conta leva a Entrar e, depois do login, de volta a `/quiz` (AC3.1.1; já verificado na u1-conta com a tela provisória).
2. Com sessão, a tela mostra o título "Quiz" e o estado de carregando da rodada (indicador em até 1 s, aviso de demora aos 5 s, erro aos 60 s, como em F7 da u1-conta).
3. Lista de 1 a 3 perguntas: aparece a primeira pergunta, as suas alternativas e "Pergunta 1 de N", com N igual ao número recebido (no máximo 3). N é contado depois de descartar as repetidas e de limitar a 3. Com menos de 3 perguntas novas, o contador mostra o número que restou (AC3.3.2). A API nunca traz uma pergunta já respondida (AC3.3.1); se a mesma pergunta vier duas vezes na lista, a segunda é descartada pelo identificador.
4. Lista vazia: a tela mostra "Você já respondeu todas as perguntas. Que tal ler um capítulo?" e o botão "Ir para a Bíblia", que leva a `/biblia` (AC3.3.3).
5. Falha ao carregar: erro comum com "Tentar de novo", que repete a chamada.

### Q2. Escolher e responder (US3.1; AC3.1.3, AC3.1.4)
1. As alternativas são opções de seleção única, em blocos clicáveis, na ordem recebida. Nenhuma vem marcada.
2. "Responder" fica desativado enquanto não há alternativa escolhida (AC3.1.3).
3. Ao clicar em "Responder", a fase passa a `enviando`: as alternativas ficam travadas e o botão fica desativado, com o indicador de carregando, desde o clique. Um segundo clique, mesmo muito rápido, não envia de novo (AC3.1.4): a proteção é na ação, não só no botão.
4. A chamada envia `questionid` (o identificador recebido) e `answer` (a posição da alternativa escolhida, começando em 0).

### Q3. Resultado imediato (US3.1; AC3.1.5, AC3.1.6)
1. Acertou: caixa verde com ícone de marca e o texto "Certo!" (AC3.1.5). A alternativa escolhida fica marcada como certa.
2. Errou: caixa vermelha com ícone de xis e o texto "Errado. A resposta certa é: <texto da alternativa certa>.", com a alternativa certa marcada (AC3.1.6). Se a API não devolver a alternativa certa, o texto é só "Errado." e nada é marcado como certa.
3. O foco segue o `interaction-spec` ("após o retorno, o foco vai para a caixa de resultado"): a caixa de resultado é um elemento focável por programa (fora da ordem de Tab) e uma região de status, que recebe o foco quando o retorno chega e é lida pelo leitor de tela. Durante o envio o foco não se perde: o botão "Responder" fica com `aria-disabled` (sem o atributo `disabled`, que tiraria o foco dele) e ignora cliques, e as alternativas travadas continuam navegáveis em leitura. O botão passa a "Próxima pergunta" ou, na última pergunta da rodada, "Ver resultado", e é o próximo item da ordem de Tab depois da caixa. As alternativas continuam travadas. Ao avançar, o foco vai para o título da próxima pergunta (ou para o título "Fim da rodada").
4. Cor nunca é o único sinal: ícone e texto acompanham a cor (NFR4).

### Q4. Falha ao enviar (US3.4; AC3.4.1, AC3.4.2)
1. `unavailable` ou `unexpected`: a caixa de erro comum "Não foi possível falar com o servidor." aparece com "Tentar de novo"; a alternativa escolhida continua marcada e as alternativas continuam travadas (AC3.4.1).
2. "Tentar de novo" envia de novo a mesma resposta, uma só chamada por clique, com a mesma proteção do duplo clique. A caixa de erro de envio some assim que a nova tentativa começa (a fase volta a `enviando`).
3. Se a API responder `already-answered` (inclusive depois de uma nova tentativa, quando a primeira gravou e a resposta se perdeu), a tela mostra o aviso "Essa pergunta já tinha sido respondida.", a pergunta fica fora da conta (Q1) e aparece "Próxima pergunta" ou "Ver resultado" (AC3.4.2). A tela não pede login nesse caso (AC1.3.4).
4. Se a falha for persistente (por exemplo, a API fora do ar), a pessoa pode sair pelo menu; as respostas já enviadas continuam valendo e a pergunta não respondida pode voltar em outra rodada (FR4.6, AC3.2.3).

### Q5. Resultado da rodada (US3.2; AC3.2.1, AC3.2.2)
1. Depois de resolver a última pergunta (respondida, ou já respondida), "Ver resultado" abre a fase `resultado`: título "Fim da rodada", o número grande "Você acertou X de N" e, abaixo, "Pontuação total: <score>".
2. X é o número de perguntas `acertou` e N é o número de perguntas contadas (`acertou` mais `errou`); perguntas `fora-da-conta` não entram em nenhum dos dois. Se houver, aparece a nota "1 pergunta não entrou na contagem." (no plural, "<k> perguntas não entraram na contagem.").
3. Se nenhuma pergunta contou (Q2): no lugar de "Você acertou X de N" aparece "Nenhuma pergunta entrou na contagem desta rodada."; a pontuação total e os botões continuam.
4. A pontuação total vem de `GET /users/me` (campo `score`), pedida quando a fase `resultado` abre, para incluir todas as respostas da rodada. Enquanto carrega, a linha mostra o indicador; se falhar, só a linha da pontuação vira o erro comum com "Tentar de novo", e o acerto continua visível.
5. "Jogar de novo" (botão principal) começa uma nova rodada: nova chamada de perguntas, volta à fase `carregando` (AC3.2.2). "Voltar ao início" leva à página inicial.

### Q6. Sair no meio, voltar e sessão expirada (US3.2, US1.3; AC3.2.3, AC1.3.3)
1. A rodada vive só em memória. Se a pessoa sair da tela (menu, "voltar" do navegador) ou recarregar a página no meio de uma rodada, ao voltar a `/quiz` começa uma rodada nova, com uma nova chamada.
2. As respostas já enviadas continuam gravadas na API e contam na pontuação total; as perguntas não enviadas não contam e podem voltar em outra rodada (AC3.2.3).
3. Se o token for recusado em qualquer chamada, a base da u1-conta leva a Entrar com o aviso de acesso expirado e, depois do login, volta a `/quiz`, que abre uma rodada nova (AC1.3.3; a verificação de ponta a ponta desse critério é desta parte).
4. Uma resposta de chamada que chega depois de a pessoa ter saído da tela, ou depois de ela ter começado uma rodada nova, é descartada: nunca aparece sobre a rodada atual.

## Telas e transições

| Tela | Acesso | Vai para |
|---|---|---|
| T6 Quiz (`/quiz`), com as fases `carregando`, `jogando`, `sem-perguntas`, `erro-rodada` | protegida (login) | T7 (fase `resultado`), Bíblia, menu |
| T7 Resultado (a fase `resultado` da mesma rota `/quiz`) | protegida | nova rodada (T6), página inicial |

As duas telas são a mesma rota: o resultado não tem endereço próprio, porque a rodada só existe em memória e recarregar começa outra.

## Cobertura dos critérios de aceite

| Critério | Onde |
|---|---|
| AC3.1.1 | Q1, passo 1 (base da u1-conta; verificado de ponta a ponta nesta parte) |
| AC3.1.2 | Q1, passo 3; tabela de chamadas |
| AC3.1.3 | Q2, passo 2 |
| AC3.1.4 | Q2, passo 3 |
| AC3.1.5 | Q3, passo 1 |
| AC3.1.6 | Q3, passo 2 |
| AC3.2.1 | Q5, passos 1, 2 e 4 |
| AC3.2.2 | Q5, passo 5 |
| AC3.2.3 | Q4, passo 4; Q6, passos 1 e 2 |
| AC3.3.1 | Q1, passo 3 (a API só sorteia perguntas novas; a tela só mostra o que recebe) |
| AC3.3.2 | Q1, passo 3 |
| AC3.3.3 | Q1, passo 4 |
| AC3.4.1 | Q4, passos 1 e 2 |
| AC3.4.2 | Q4, passo 3; Q5, passo 2 |

## Pontos em aberto

- Pré-requisito externo: as mudanças da API FR7.1 (CORS e 401), FR7.2 (devolver `correctAnswer`) e FR7.3 (só perguntas ainda não respondidas) são tarefa à parte; o desenho tolera a falta de `correctAnswer`, mas sem FR7.3 a tela pode receber perguntas repetidas e a verificação de AC3.3.1 só é possível com a API alterada.
- Falha persistente do tipo `unexpected` (por exemplo, pergunta inexistente na API): "Tentar de novo" repete a mesma chamada sem sair do lugar; a saída é o menu. Se isso se mostrar um problema real, um botão para pular a pergunta é uma mudança posterior.
- Quanto vale cada acerto na pontuação é regra da API, não desta parte.
- Texto exato das mensagens: ajustável na construção, sem mudar os fluxos.
