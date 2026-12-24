# Desenho de Segurança — u4-extras

Base: `security-requirements`, `performance-requirements`, `tech-stack-decisions`, `functional-spec` e `contract-summary`. A sessão continua toda na base da u1-conta; esta parte não cria mecanismo novo.

## Sessão, token e dado pessoal (NFR5.1 a NFR5.5)

- O perfil chama `request` com `auth: true`; o versículo, sem `auth`, então nunca leva o token.
- O ApiClient passa a enviar `cache: 'no-store'` nas chamadas com login, para nome, e-mail, pontuação e respostas do quiz não ficarem no cache HTTP do navegador.
- Os arquivos novos não mencionam `sessionStore`, `localStorage` nem `sessionStorage`, e nada do perfil vai para `console` ou para o endereço.
- `session-expired` não produz ação na tela: o AppShell (`useSessionTransitions`) leva a Entrar e, depois do login, volta a `/perfil`.
- Recusa de outra origem e HTTPS no site publicado continuam sendo do ApiClient.

## Entrada e saída de dados (NFR5.6, NFR5.9)

| Módulo | Aceita | Caso contrário |
|---|---|---|
| `versiculoApi` | `book` e `texto` em texto não vazio; `chapter` e `versiculo` inteiros positivos | `unexpected` (cartão ausente) |
| `perfilApi` | `name` e `email` em texto; `score` inteiro; devolve só esses três | `unexpected` |

Todo valor entra na tela como texto do React; `dangerouslySetInnerHTML` continua barrado pelo estilo. Um erro de desenho no cartão fica preso numa proteção própria que não mostra nada, para a página inicial continuar de pé. A falha da chamada do versículo é silenciosa de propósito (o rascunho T1 pede que o cartão simplesmente não apareça); o erro de desenho é registrado em `console.error`, sem dados.

## Conteúdo, configuração, testes e publicação (NFR5.7, NFR5.8, NFR6.1, NFR7.1 a NFR7.3, NFR8.1)

- Sem recurso externo, sem dependência nova, política de conteúdo sem mudança.
- Endereço da API só pelo ApiClient.
- Testes dos dois adaptadores, das duas telas e dos fluxos E1 a E3; piso de 80% e `npm run verify` como sempre.
- Publicação herdada.

## Ameaças e respostas

| Ameaça | Resposta |
|---|---|
| Marcação executável no versículo ou no nome | texto do React, regra de estilo e política de conteúdo |
| Dado pessoal no computador depois de sair | nada gravado e `no-store` nas chamadas com login |
| Ver o perfil de outra pessoa | a API usa o dono do token; o front-end não envia identificador |

## Alternativas consideradas

| Decisão | Rejeitada | Motivo |
|---|---|---|
| `no-store` no ApiClient | Depender só de cabeçalhos de cache da API | o contrato não define esses cabeçalhos |
