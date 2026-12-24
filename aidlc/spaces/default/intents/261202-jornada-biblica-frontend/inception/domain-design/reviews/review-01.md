## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-08T23:24:54Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/components.md > SessionStore behaviour e AppShell behaviour | O AppShell precisa levar a Entrar com aviso só quando a sessão termina por expiração (AC1.3.1) e voltar à tela de origem (AC1.3.2). O SessionStore só avisa que a sessão "começa ou termina", sem dizer por quê. Assim, "Sair" (encerrado pelo AccountArea) e token recusado (encerrado pelo ApiClient) são indistinguíveis. Também não está dito quem guarda a tela de origem nem quem navega depois do login, já que o AccountArea não depende do AppShell. | Registrar que o fim de sessão leva o motivo (saída ou recusa do token) e que o AppShell guarda a tela de origem e decide o destino após o login. | New |
| R-02 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/decisions.md > ADR-003 Consequences | A ADR cita "limitando as origens por CORS" como redução do risco de roubo do token por código injetado. O CORS não faz isso: o código injetado roda na própria origem permitida, pode enviar o token a outro servidor, e o token roubado pode ser usado fora do navegador, onde o CORS não se aplica. Você estaria aceitando o armazenamento local contando com uma proteção que não existe. | Retirar o CORS das mitigações e reconfirmar a aceitação do risco só com as que valem (textos exibidos como texto, sem scripts de terceiros), dizendo também quanto tempo o token vale ou que isso é desconhecido. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/components.md > ApiClient behaviour e SharedUi behaviour | Os limites de 1 s, 5 s e 60 s aparecem nos dois componentes ("aplica os limites" no ApiClient e os mesmos tempos no SharedUi). Não fica claro quem controla o relógio e quem cancela a chamada aos 60 s. | Definir um dono, por exemplo: o ApiClient cancela aos 60 s e devolve o erro; o SharedUi cuida apenas do que é mostrado durante a espera. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/traceability.json > US1.1 e US3.1 | US1.1 inclui FR7.1 (CORS, AC1.1.5) e US3.1 inclui FR7.2 (devolver a certa), mas apontam só para AccountArea e QuizArea. Nenhuma história aponta para o ApiAccessPolicy, e a parte de FR7.2 no ApiQuizService não aparece. O trabalho na API pode ficar sem dono ao dividir as Units, e o CORS é necessário já na primeira fatia. | Ao gerar as Units, atribuir explicitamente FR7.1 à primeira fatia e FR7.2 à fatia do quiz, ou registrar essas ligações nos artefatos deste estágio. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/components.md > ApiQuizService entities e external_dependencies | O ApiQuizService usa o MongoDB para a "pontuação", mas nenhuma entidade dele tem esse dado. A pontuação é lida em GET /users/me, de um registro de usuário da API sem dono declarado no catálogo. Quem implementar não sabe que registrar a resposta toca (ou não) o cadastro do usuário. | Dizer que a pontuação fica no usuário da API existente e se o ApiQuizService a atualiza ao registrar a resposta. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/domain-design/decisions.md > registro de decisões (resposta Q2) | A resposta Q2 (clonar o repositório da API dentro desta pasta) não aparece em nenhum artefato, e também não está dito como as mudanças FR7 chegam à API publicada, exigida pela primeira fatia. Um clone dentro deste projeto pode acabar versionado junto com o front-end, que é publicado a cada integração. | Registrar onde o clone fica, que ele não é versionado no repositório do front-end e como a API alterada é publicada (ou deixar isso como questão em aberto com responsável). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Nenhuma além dos sensores do estágio | Não executada | Conferência manual do catálogo: sem ciclos, `depends_on`/`dependents` simétricos, referências de componentes e entidades resolvem, e as 12 histórias estão na rastreabilidade. |

### Summary

O desenho é implementável: fronteiras claras e sem ciclos. Antes de aprovar, pese dois pontos: o fim de sessão não distingue saída de expiração, e a ADR-003 conta o CORS como proteção do token, o que ele não é.
