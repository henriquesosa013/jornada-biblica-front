# Especificação Funcional — u4-extras

Base: `unit-of-work` (U4), `unit-of-work-story-map`, `stories` (US4.1 e US5.1), `requirements` (FR5.1, FR6.1), `components` (BibleArea e AccountArea), `contract-summary` (contratos 1, 2 e 4), `mockups` (T1 e T9) e `interaction-spec`. Esta parte é do tipo `ui`: não tem entidades próprias nem regras numeradas; este documento é a fonte de verdade dos fluxos, estados e telas. Não houve pergunta a você: os requisitos e os rascunhos já definem o comportamento.

## Escopo

- Cartão "Um versículo para você" na página inicial, para qualquer pessoa (com ou sem login).
- Tela "Perfil" (T9), protegida por login, com nome, e-mail e pontuação, e o item "Perfil" no menu de quem entrou.
- Fora: editar perfil, recuperar senha, favoritos, compartilhar versículo, ligar o versículo à tela da Bíblia.

## Dados que a parte maneja

| Dado | Dono | Onde vive | Observação |
|---|---|---|---|
| Versículo do dia (livro, capítulo, número, texto) | API (`GET /bible/verseday`) | memória da tela inicial | a API sorteia um novo a cada chamada; cada visita à página inicial pede outro |
| Nome, e-mail e pontuação | API (`GET /users/me`) | memória da tela Perfil | pedidos a cada visita; nada é guardado no navegador |

## Chamadas à API (ApiClient)

Os avisos de 1 s e 5 s e o limite de 60 s são os da u1-conta.

| Chamada | Login | Resposta | Resultado na tela |
|---|---|---|---|
| `GET /bible/verseday` | não | 200 com `book` e `texto` em texto não vazio e `chapter` e `versiculo` inteiros positivos | cartão com o texto e a referência |
| `GET /bible/verseday` | não | falha (`unavailable`, `unexpected`) ou corpo fora do formato (inclui nulo ou lista vazia) | o cartão não aparece; o resto da página continua (AC4.1.2) |
| `GET /users/me` | sim | 200 com `name` e `email` em texto e `score` inteiro | lista do perfil |
| `GET /users/me` | sim | falha ou corpo fora do formato | erro comum com "Tentar de novo" |
| `GET /users/me` | sim | `session-expired` (401 ou 400 "erro no token") | nada muda na tela: a base leva a Entrar com o aviso e, depois do login, volta a `/perfil` |

## Fluxos

### E1. Versículo na página inicial (US4.1; AC4.1.1, AC4.1.2)
1. A página inicial aparece inteira, com título e botões, sem esperar o versículo.
2. Passado 1 s sem resposta, o lugar do cartão mostra "Carregando…"; aos 5 s, o aviso de demora.
3. Com a resposta, aparece o cartão: título "Um versículo para você", o texto do versículo e a referência no formato "<livro> <capítulo>:<número>".
4. Em qualquer falha, o lugar do cartão fica vazio, sem mensagem de erro nem botão (`mockups`, T1).
5. Sair da página antes da resposta faz a tela ignorá-la (o ApiClient não oferece cancelamento a quem chama); ao voltar, um novo versículo é pedido.

### E2. Ver o perfil (US5.1; AC5.1.1)
1. Sem sessão, abrir `/perfil` leva a Entrar e, depois do login, volta a `/perfil`.
2. Com sessão, a tela mostra o título "Perfil" e o estado de carregando (indicador em 1 s, demora aos 5 s, erro aos 60 s).
3. Com a resposta, aparece a lista "Nome", "E-mail" e "Pontuação".
4. Falha: erro comum com "Tentar de novo", que repete a chamada; ao acionar, o foco vai para o título "Perfil".

### E3. Menu (US5.1; AC5.1.2)
1. Com sessão, o menu mostra "Bíblia", "Quiz", "Perfil" e "Sair"; sem sessão, "Perfil" não aparece.

## Máquina de estados

| Peça | Estados | Transições |
|---|---|---|
| Cartão do versículo | `pendente`, `carregando`, `demora`, `pronto`, `ausente` | começa em `pendente`; 1 s leva a `carregando`; 5 s a `demora`; resposta válida a `pronto`; falha a `ausente` |
| Perfil | `pendente`, `carregando`, `demora`, `pronto`, `erro` | igual ao cartão, com `erro` no lugar de `ausente`; "Tentar de novo" volta a `pendente` |

## Telas e transições

| Tela | Acesso | Vai para |
|---|---|---|
| T1 Início (`/`), com o cartão | aberta | como na u1-conta |
| T9 Perfil (`/perfil`) | protegida (login) | pelo menu |

## Cobertura dos critérios de aceite

| Critério | Onde |
|---|---|
| AC4.1.1 | E1, passo 3 |
| AC4.1.2 | E1, passo 4 |
| AC5.1.1 | E2, passos 2 e 3 |
| AC5.1.2 | E3 |

## Pontos em aberto

- O texto bíblico (`nvi.json` da API) depende de permissão de publicação, como na Bíblia.
- `GET /users/me` e o 401 dependem das mudanças da API (FR7.1); CORS também.
