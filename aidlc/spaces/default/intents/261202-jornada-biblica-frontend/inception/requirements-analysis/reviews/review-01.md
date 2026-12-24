## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-08T22:59:04Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/requirements-analysis/requirements.md > Questões em aberto (FR7) e Dependências | Ninguém está definido para fazer as mudanças da API (dentro deste fluxo ou à parte). A primeira fatia combinada, "criar conta e entrar" contra a API local e a publicada, já depende do CORS (FR7.1), porque hoje o navegador não consegue chamar a API. A seção Dependências também junta FR7.1 a FR7.3 em um só bloco, embora FR7.2 e FR7.3 só afetem o quiz. | Decidir quem faz o FR7 e quando. Registrar que o FR7.1, publicado também na API publicada, precisa estar pronto antes da primeira fatia, e que FR7.2 e FR7.3 precisam estar prontos antes do quiz. | New |
| R-02 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/requirements-analysis/requirements.md > FR1.2, FR2.4, FR4.4, FR5.1, FR6.1 | A navegação da área logada está incompleta. FR2.4 diz que o login abre "a área logada", mas nenhum requisito diz que tela é essa (o rascunho T4a, escolhido na Q5, tem uma tela "Olá, [nome]"). O menu do FR1.2 só tem Bíblia, Quiz e Sair, então o Perfil (FR6.1) não tem como ser aberto; o rascunho T4a incluía "Perfil" no menu. Também não está dito se a pessoa logada consegue voltar à página inicial, onde fica o versículo do dia. O "Voltar ao início" do rascunho T7 não aparece no FR4.4. | Definir a tela que abre depois do login, incluir no FR1.2 o item "Perfil" (quando o FR6 entrar) e o caminho para a página inicial, e dizer se o fim da rodada tem "Voltar ao início". | New |
| R-03 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/requirements-analysis/requirements.md > FR2.7, FR4.7 e Questões em aberto (resposta 400) | A API responde 400, e não 401, a um login inválido ou expirado. O FR2.7 fala só em "recusa da API", e o FR4.7 trata outra recusa ("já foi respondida") na mesma chamada. Nenhum critério diz como separar os casos; um desenvolvedor pode mandar para o login quem só repetiu uma resposta, ou o contrário. "Voltar à mesma tela" também não diz o que acontece no quiz: a mesma pergunta com a escolha mantida, ou uma rodada nova. | Escrever como o front-end reconhece o login expirado (pelo corpo da resposta, pela validade do token, ou incluindo no FR7 a mudança para 401) e dizer o que a pessoa vê ao voltar para o quiz no meio de uma rodada. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/requirements-analysis/requirements.md > FR4.7 e FR4.4 | Se a API gravar a resposta mas o retorno se perder (falha de rede ou o limite de 60 s do NFR1), "Tentar de novo" recebe "já respondida". A pessoa não vê se acertou, e não está definido como essa pergunta entra em "quantas acertou de quantas". | Definir como a pergunta sem resultado aparece no fim da rodada (por exemplo, fora da contagem, com aviso), ou fazer a API devolver o resultado já gravado. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/inception/requirements-analysis/requirements.md > FR7 e Suposições | As origens estão incompletas ou trocadas. A permissão para alterar a API vem da restrição C-T2 do registro de restrições, que não é citada no FR7. A ausência de exigência de privacidade é atribuída ao `scope-document`, mas está na C-R1 do registro de restrições. | Citar C-T2 no FR7 e trocar a fonte da suposição de privacidade para C-R1. | New |

### Summary

Os requisitos são claros, em geral testáveis, e a lista de IDs do `traceability.json` confere com o `requirements.md`. Antes de aprovar, vale resolver quem faz as mudanças da API, a navegação depois do login e o tratamento do erro 400; a permissão de uso do texto em `nvi.json`, já listada em aberto, também precisa de resposta antes de publicar o site.
