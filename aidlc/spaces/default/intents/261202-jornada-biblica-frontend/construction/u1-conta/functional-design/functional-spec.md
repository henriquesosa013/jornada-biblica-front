# Especificação Funcional — u1-conta

Base: `unit-of-work` (U1), `unit-of-work-story-map`, `stories` (US1.1 a US1.4), `requirements`, `components`, `contract-summary`, `mockups`, `interaction-spec` e `functional-design-questions.md`. Esta parte é do tipo `ui`: não tem entidades próprias nem regras numeradas; este documento é a fonte de verdade dos fluxos, dos estados e das telas.

## Escopo

- Primeira fatia de ponta a ponta (walking skeleton, a versão mínima que roda do início ao fim): abrir o site, criar conta, entrar, sair, e ver a página inicial e o menu.
- Base compartilhada que as outras partes usam: ApiClient, SessionStore, bloco de estados (SharedUi) e AppShell (rotas, menu e guarda de telas protegidas).
- Telas provisórias para Bíblia (aberta) e Quiz (protegida por login), até as partes u2-biblia e u3-quiz as substituírem.
- Fora: leitura real da Bíblia, quiz, versículo do dia, perfil.

## Dados que a parte maneja

| Dado | Dono | Onde vive | Observação |
|---|---|---|---|
| Sessão (token) | SessionStore | armazenamento local do navegador | só o token; nunca a senha |
| Tela de origem (`returnTo`) | AppShell | memória | rota que a pessoa tentava abrir antes de ser mandada a Entrar |
| Motivo do fim da sessão | SessionStore | memória | `logout` ou `rejected-token` |
| Estado de uma chamada | SharedUi | memória da tela | `loading`, `slow`, `error`, `empty`, `ready` |
| E-mail sugerido para Entrar | AppShell | memória | preenchido depois de um cadastro bem-sucedido |

## Resultado das chamadas à API (ApiClient)

O ApiClient devolve sempre `ok` com os dados, ou `error` com um `kind`. Mapeamento fechado, resolvendo o que o contrato deixou aberto:

| Rota | Resposta da API | kind |
|---|---|---|
| `POST /register` | 201 | ok |
| `POST /register` | 400 com `erro` igual a "usuario ja existe" | `email-in-use` |
| `POST /login` | 200 com `token` | ok |
| `POST /login` | 404, ou 400 (senha incorreta) | `bad-credentials` |
| qualquer rota protegida | 401 | `session-expired` |
| qualquer rota protegida | 400 com `mensagem` igual a "erro no token" (comportamento atual da API, até a mudança para 401) | `session-expired` |
| `POST /questions/answer` | 400 com `erro` igual a "você já respondeu essa pergunta" | `already-answered` |
| qualquer rota | 5xx, falha de rede ou tempo de 60 s esgotado | `unavailable` |
| qualquer rota | qualquer outro código ou corpo | `unexpected` |

Os kinds `already-answered` e `session-expired` nunca se confundem: a decisão usa o código e o texto exatos da tabela, e um 400 de outro texto vira `unexpected`.

Tempo: o ApiClient cancela a chamada aos 60 s. Ele avisa quem chamou aos 1 s (`loading`) e aos 5 s (`slow`) por um retorno de estado; o SharedUi só mostra o que recebe.

## Operações do SessionStore

| Operação | Efeito |
|---|---|
| `start(token)` | grava o token e passa para `signed-in` |
| `end(reason)` | apaga o token e passa para `signed-out` com o motivo (`logout` ou `rejected-token`) |
| `current()` | devolve o estado e o motivo do último fim |
| `subscribe(listener)` | avisa quem escuta a cada mudança |

Ao carregar o site, se houver token guardado o estado inicial é `signed-in`; a validade só é conhecida quando a API recusa o token.

## Máquina de estados da sessão

| Estado atual | Evento | Guarda | Próximo estado | Ações |
|---|---|---|---|---|
| signed-out | login aceito | token recebido | signed-in | `start(token)`; levar a `returnTo` se houver, senão à página inicial |
| signed-in | "Sair" | nenhuma | signed-out | `end(logout)`; levar à página inicial |
| signed-in | `session-expired` | vindo de qualquer chamada | signed-out | `end(rejected-token)`; guardar a rota atual em `returnTo`; levar a Entrar com o aviso de acesso expirado |
| signed-in | site recarregado | token guardado | signed-in | nenhuma |

Só o motivo `rejected-token` mostra o aviso "Seu acesso expirou. Entre de novo para continuar.". Depois de "Sair" não há aviso.

## Fluxos

### F1. Abrir o site (US1.4)
1. A pessoa abre a página inicial.
2. Sem sessão: aparecem "Começar agora" (abre o cadastro) e "Ler a Bíblia"; o menu mostra Bíblia, Entrar e Criar conta.
3. Com sessão: aparecem "Jogar o quiz" e "Ler a Bíblia"; o menu mostra Bíblia, Quiz e Sair.
4. O nome do site, no topo, leva sempre à página inicial.

### F2. Criar conta (US1.1)
1. A pessoa preenche nome, e-mail e senha.
2. Ao sair de um campo e ao enviar, o front-end valida: nome não vazio, e-mail com formato válido, senha não vazia (Q1). Se algum falhar, nada é enviado e o campo é apontado em texto, com o que a pessoa digitou mantido.
3. Ao enviar, o botão fica desativado com o indicador de carregando; cliques repetidos não enviam de novo.
4. `ok`: guardar o e-mail em "e-mail sugerido", levar a Entrar com o aviso "Conta criada. Entre para continuar.".
5. `email-in-use`: aviso "Este e-mail já tem uma conta.", com link para Entrar; os campos ficam como estavam.
6. `unavailable` ou `unexpected`: caixa de erro com "Tentar de novo", que reenvia os mesmos dados.

### F3. Entrar (US1.2)
1. A pessoa informa e-mail e senha; validação de campos vazios como em F2.
2. `ok`: `start(token)` e leva a `returnTo`, ou à página inicial já logada.
3. `bad-credentials`: "E-mail ou senha incorretos.", sem dizer qual; o e-mail é mantido e a senha é limpa.
4. `unavailable` ou `unexpected`: como em F2, passo 6.

### F4. Sair (US1.2)
1. "Sair" chama `end(logout)` e leva à página inicial.
2. O botão voltar do navegador não reabre telas protegidas: a guarda de F5 vale em toda navegação.

### F5. Tela protegida sem sessão (US1.2, AC1.2.4)
1. A pessoa abre o Quiz (ou volta a ele) sem sessão.
2. Guardar a rota em `returnTo` e levar a Entrar, sem o aviso de expiração.

### F6. Sessão expirada (US1.3)
1. Qualquer chamada protegida devolve `session-expired`.
2. O ApiClient pede `end(rejected-token)`.
3. O AppShell guarda a rota atual em `returnTo` e leva a Entrar com o aviso de acesso expirado.
4. Depois do login, volta a `returnTo`.
5. Se a rota era o Quiz, a tela do quiz abre sem estado de rodada (ela vive só em memória), o que começa uma rodada nova; as respostas já enviadas continuam valendo na API.
6. Um `already-answered` nunca pede login.

### F7. Estados de chamada (NFR1)
1. Até 1 s sem resposta: indicador de carregando.
2. Após 5 s: "A conexão está demorando. Aguarde um instante.".
3. Após 60 s ou falha: "Não foi possível falar com o servidor." com "Tentar de novo".
4. Lista vazia: texto de vazio da tela.

## Telas e transições

| Tela | Acesso | Vai para |
|---|---|---|
| T1 Página inicial | aberta | T2, T3, Bíblia provisória, Quiz provisório |
| T2 Criar conta | aberta (logada vai para T1) | T3 (depois do cadastro) |
| T3 Entrar | aberta (logada vai para T1) | `returnTo` ou T1 |
| Bíblia provisória | aberta | menu |
| Quiz provisório | protegida | F5 sem sessão; com sessão, texto "Em construção" |

As telas provisórias mostram o título da área e "Em construção"; a do Quiz é a mesma que a parte u3-quiz vai substituir.

## Cobertura dos critérios de aceite

| Critério | Onde |
|---|---|
| AC1.1.1 a AC1.1.4 | F2, F7, mapeamento de chamadas |
| AC1.1.5 (navegador chama a API) | pré-requisito externo: mudança do CORS na API; verificado no teste de ponta a ponta |
| AC1.2.1 a AC1.2.3 | F3, máquina de estados da sessão |
| AC1.2.4 | F4 e F5 |
| AC1.2.5 | dados da parte (só o token é guardado) |
| AC1.3.1, AC1.3.2, AC1.3.4 | F6 e mapeamento de chamadas; verificados com respostas simuladas da API, porque a única tela protegida desta parte é a provisória do Quiz |
| AC1.3.3 | F6, passo 5: a rodada vive só em memória, então volta nova; a verificação de ponta a ponta fica em u3-quiz |
| AC1.4.1 a AC1.4.3 | F1 e telas |
| AC1.4.4 | acessibilidade, ver `frontend-components.md` |

## Pontos em aberto

- Quanto tempo vale o token: configuração da API desconhecida; não muda este desenho.
- Texto exato das mensagens: ajustável na construção, sem mudar os fluxos.
