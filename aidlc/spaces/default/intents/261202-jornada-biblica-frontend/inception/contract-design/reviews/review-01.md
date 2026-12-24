## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-09T00:53:26Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/contract-design/contract-summary.md > Tabela de contratos, linha 1 | A linha 1 lista só u1-conta e u4-extras como consumidores da API de conta, mas u3-quiz também precisa dela. FR4.4 exige mostrar a pontuação total no resultado da rodada, components.md diz que QuizArea "lê a pontuação", e o contrato 3 não devolve pontuação. A única fonte é `GET /users/me`. Quem construir u3-quiz não encontra essa dependência, e uma mudança nessa rota pode quebrar o resultado sem ninguém perceber. u1-conta, por sua vez, não usa o perfil. | Incluir u3-quiz como consumidor do contrato 1 e dizer que a pontuação do resultado vem de `GET /users/me` (campo `score`). Dizer também o que a tela mostra se essa chamada falhar. | New |
| R-02 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/contract-design/contract-summary.md > Regras comuns, Contratos 1 e 3, Questões em aberto | As mudanças aprovadas em Q2 e Q3 (401 no lugar de 400, cadastro sem devolver a senha, resposta em falha inesperada) não estão registradas em outro lugar. A tabela "Tarefa fora deste plano: mudanças na API" de unit-of-work.md lista só CORS, FR7.2 e FR7.3, e requirements.md não tem requisito para elas. O resumo não diz antes de qual parte cada uma precisa estar pronta. Além disso, no contrato 3 o 401 aparece sem a marca "novo", então pela regra do próprio documento parece já existir, embora hoje a API responda 400. Há risco de as mudanças ficarem esquecidas e o aviso de login expirado (FR2.7) não funcionar. | Acrescentar uma tabela com todas as mudanças da API (as três de FR7 e as três novas), com a origem (Q2, Q3) e a parte cujo teste de ponta a ponta depende de cada uma. Marcar o 401 como "novo" no contrato 3. Dizer se o front-end ainda trata o 400 de login expirado até a API mudar, já que requirements.md diz que ele "trata os dois". | New |
| R-03 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/contract-design/contract-summary.md > Contratos 1 e 3 (respostas de erro) e Contrato 4, ApiClient.error.kind | Não há como saber qual resposta da API vira qual `kind`. No login há 404 e 400, sem corpo definido. Em `/questions/answer`, o mesmo 400 serve para "já respondida" e "pergunta inexistente", e só o primeiro texto é informado. Os dois casos exigem comportamentos diferentes (FR4.7: avisar e seguir para a próxima). Quem implementar o ApiClient terá de adivinhar ou ler o código da API. | Acrescentar uma tabela rota + status + corpo exato -> `kind`, incluindo o login (404 e 400 viram `bad-credentials`), o formato `{"erro": ...}` de cada 400, e o destino de 500, falha de rede, tempo esgotado e qualquer status não listado (`unavailable` ou `unexpected`). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/contract-design/contract-summary.md > Contrato 4: base compartilhada de u1-conta | O contrato traz só listas de estados. O ApiClient devolve apenas `ok` ou `error`, sem meio de avisar a tela da demora de 5 s, embora unit-of-work.md diga que ele controla os limites de 5 s e 60 s e o SharedUi só mostra o estado. O SessionStore não declara operações (iniciar com token, encerrar com motivo, consultar, escutar). O bloco de estados não declara a ação "Tentar de novo". Como u1-conta é construída primeiro, isso pode ser fechado no design dela, mas u2, u3 e u4 ainda não têm uma forma combinada para usar. | Declarar como o estado `slow` chega à tela, as operações do SessionStore e as entradas do bloco de estados (estado, mensagem, tentar de novo), ou registrar que o design de u1-conta define essas formas antes das demais partes começarem. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (nenhuma além dos sensores da etapa) | Não executada | A revisão foi feita por leitura cruzada com unit-of-work.md, unit-of-work-dependency.md, components.md e requirements.md. Os formatos que o resumo diz ter lido do código da API não foram conferidos, porque o código não faz parte do material desta revisão. |

### Summary

Os contratos cobrem as rotas principais e o grafo de dependências não tem ciclos. Antes de aprovar, vale corrigir três pontos: u3-quiz depende da rota de perfil sem isso estar registrado, as novas mudanças da API não têm acompanhamento, e falta o mapeamento das respostas de erro.
