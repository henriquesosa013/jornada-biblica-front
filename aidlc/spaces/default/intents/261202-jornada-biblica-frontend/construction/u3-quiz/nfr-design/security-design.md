# Desenho de Segurança — u3-quiz

Base: `security-requirements`, `performance-requirements`, `tech-stack-decisions`, `functional-spec` e `contract-summary`. A proteção da sessão continua toda na base da u1-conta (SessionStore, ApiClient, rota protegida, política de conteúdo); esta parte não cria mecanismo novo. Não houve pergunta a você.

## Fronteiras de confiança

```
Pessoa -> área do quiz -> ApiClient (anexa o token) -> API Jornada Bíblica
                ^                                            |
                +------- resposta validada pelo quizApi <----+
```

Texto alternativo: a área nunca vê o token; ela pede ao ApiClient, que o anexa e fala com a API; o que volta é conferido pelo `quizApi` antes de chegar à tela.

## Sessão e token (NFR5.1 a NFR5.5)

- A área usa de `useServices()` somente o `apiClient`; nenhum arquivo de `src/quiz/` menciona `sessionStore`, `localStorage` ou `sessionStorage`, e um teste confere isso.
- As três chamadas usam `request` com `auth: true`. A recusa de outra origem, a exigência de HTTPS no site publicado e o fim da sessão quando o token é recusado são do ApiClient.
- `session-expired` não produz ação na área: sem erro, sem contar a pergunta, sem avançar. O AppShell (`useSessionTransitions`) leva a Entrar e, depois do login, a área monta de novo, com rodada nova.
- Um corpo de sucesso nulo ou fora do formato é `unexpected`, nunca erro de código. O `ErrorBoundary` da área só pega erro de renderização, então as chamadas tratam os próprios erros (ver `performance-design`, envio único).
- Nada do quiz é gravado no navegador nem escrito em `console`.

## Entrada e saída de dados (NFR5.6, NFR5.9)

O módulo `src/quiz/quizApi.js` é o único que interpreta as respostas:

| Chamada | Aceita | Caso contrário |
|---|---|---|
| Perguntas | lista; cada item com `_id` e `question` em texto não vazio e `answers` com pelo menos 2 textos; repetidas por `_id` descartadas; no máximo 3 | `unexpected` |
| Resposta | `iscorrect` booleano; `correctAnswer` usado só se for inteiro dentro das alternativas | sem `iscorrect`: `unexpected`; certa inválida: nenhuma marcada |
| Pontuação | `score` inteiro | `unexpected` |

A área só guarda os campos que mostra ou envia; o resto (nome e e-mail vindos de `/users/me`, por exemplo) é descartado no próprio módulo.

Na saída, o corpo do envio é `{ questionid, answer }`: o `_id` recebido e o índice da alternativa clicada. O redutor recusa índice fora do intervalo, e sem escolha válida não há envio.

Todo texto entra na tela como texto do React; `dangerouslySetInnerHTML` continua barrado pelo estilo (`react/no-danger`).

## Envio sem duplicidade (NFR5.10)

Trava por referência no clique, `POST` só em manipulador de evento e nenhuma repetição automática (ver `performance-design`).

## Conteúdo e dependências (NFR5.7, NFR5.8)

Sem recurso externo, sem dependência nova e sem mudança na política de conteúdo: a origem da API já está em `connect-src`. A barra de progresso é o `<progress>` nativo.

## Configuração, testes e publicação (NFR6.1, NFR7.1 a NFR7.3, NFR8.1)

- O endereço da API chega só pelo ApiClient (`VITE_API_URL`); não há endereço no código da área.
- Testes com Vitest, Testing Library e MSW: o redutor sem tela, o `quizApi`, os fluxos Q1 a Q6 na tela e as verificações de segurança acima; o piso de 80% de linhas e o `npm run verify` valem para os arquivos novos.
- A publicação é a mesma da u1-conta; nada muda.

## Ameaças e respostas

| Ameaça | Resposta |
|---|---|
| Marcação executável em texto da API | texto do React, regra de estilo e política de conteúdo |
| Resposta enviada duas vezes | trava por referência; a API recusa a repetida |
| Vazamento do token | a área não tem acesso a ele; o ApiClient só o envia à origem configurada |
| Resposta atrasada sobre outra rodada | número da rodada e posição em cada ação |
| Descobrir a certa antes de responder | depende da API (FR7.2); o front-end só mostra o que recebe |

## Alternativas consideradas

| Decisão | Rejeitada | Motivo |
|---|---|---|
| Validação num módulo próprio | Conferir o formato dentro dos componentes | um só lugar, testável sem tela |
| Descartar campos não usados de `/users/me` | Guardar o perfil inteiro para a u4-extras | o perfil é da u4-extras; guardar dado pessoal sem usar não se justifica |
