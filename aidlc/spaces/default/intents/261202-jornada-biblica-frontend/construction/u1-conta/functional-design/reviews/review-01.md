## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-10T23:35:12Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/functional-spec.md > F3 Entrar e Dados que a parte maneja | AC1.1.1 exige a tela Entrar "com o e-mail preenchido". O F2 passo 4 guarda o "e-mail sugerido", mas o F3 não diz que o campo de e-mail começa preenchido com ele, nem quando o valor é descartado (depois de entrar, de sair ou de trocar de tela). | Acrescentar ao F3 que o campo de e-mail abre com o e-mail sugerido e definir quando ele é limpo. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/functional-spec.md > F7 passo 1 e Tempo | O F7 diz "Até 1 s sem resposta: indicador de carregando", mas o F2 passo 3 mostra o indicador no mesmo instante do envio e o ApiClient só avisa `loading` aos 1 s. O momento em que o indicador aparece fica ambíguo. | Fixar um só momento (no envio, ou ao receber `loading` aos 1 s) e usar o mesmo texto em F2, F3 e F7. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/functional-spec.md > F2 passo 2 | "E-mail com formato válido" e "nome não vazio" não dizem se espaços são aparados nem qual é a regra de formato. Quem implementa vai ter de decidir sozinho, e AC1.1.2 depende dessa regra. | Declarar a regra (por exemplo, aparar espaços; formato mínimo `algo@algo.algo`). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/functional-spec.md > Resultado das chamadas à API e Máquina de estados da sessão | O contrato 4 diz que a requisição do ApiClient "precisa de login", mas o spec não diz que o ApiClient manda `Authorization: Bearer <token>` nem o que ele faz quando uma chamada protegida sai sem token. Também falta dizer que duas respostas `session-expired` simultâneas dão um único `end(rejected-token)` e não sobrescrevem `returnTo`. A máquina de estados não trata `session-expired` no estado `signed-out`. | Acrescentar a regra do cabeçalho, o comportamento sem token e a idempotência do tratamento de `session-expired`. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/frontend-components.md > EstadoDaChamada | O componente lista os estados "oculto, carregando, demora, erro, vazio". O contrato 4 define `request_state` como loading, slow, error, empty e ready. O nome `oculto` não bate com `ready`. | Alinhar o nome ao contrato 4 (`ready`) ou documentar `oculto` como a apresentação visual de `ready`. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/functional-design/functional-spec.md > F2 passo 6 | "Tentar de novo" reenvia o cadastro depois de um tempo esgotado de 60 s. Se a API chegou a criar a conta, o reenvio devolve `email-in-use` e a pessoa fica sem saber que a conta existe. | Dizer o que a tela mostra nesse caso, por exemplo uma dica para tentar Entrar ao ver "Este e-mail já tem uma conta". O link para Entrar já existe no passo 5. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Sensores do estágio (design apenas, sem código nem testes) | Não executados por este revisor | Verificação manual: os 18 ACs de AC1.1.1 a AC1.4.4 aparecem em `traceability.json` e têm um comportamento descrito no spec. |

### Summary

O desenho é implementável. Cada AC de US1.1 a US1.4 tem um fluxo descrito. O mapeamento de respostas da API é fechado e bate com o contrato 1, e as máquinas de estado não têm estados mortos. O desenho não escolhe tecnologia. Restam seis lacunas menores de precisão, nenhuma bloqueante.
