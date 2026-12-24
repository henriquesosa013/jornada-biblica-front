# Mapa de Dependências Externas

Um **Bolt** é uma passagem de construção sobre uma parte do trabalho (B1 a B4, ver `bolt-plan.md`). Este mapa lista o que está fora das partes e que algum Bolt precisa. Base: `bolt-plan`, `contract-summary`, `requirements`, `unit-of-work` e `delivery-planning-questions.md`.

## Tarefa à parte: mudanças no repositório da API

Feitas em conjunto, no repositório `jornada-biblica-api`, que fica fora deste plano. Dono: você, com ajuda. Prazo: não estimado.

| # | Mudança | Origem | Bloqueia | Se atrasar |
|---|---|---|---|---|
| 1 | Liberar o navegador (CORS) para as origens local e publicada | FR7.1 | B1 (teste de ponta a ponta) | B1 não pode ser verificado; adiar a verificação com respostas simuladas |
| 2 | Responder 401 quando o login expira | Q2 do Contract Design | B1 para o aviso de login expirado de ponta a ponta | o front-end trata o 400 atual, lendo a mensagem |
| 3 | Cadastro sem devolver a senha e com resposta quando falhar | Q3 do Contract Design | nenhum Bolt específico; vale antes da publicação | publicar só depois de corrigir |
| 4 | Devolver a alternativa certa depois de responder | FR7.2 | B3 | B3 só com respostas simuladas |
| 5 | Sortear só perguntas não respondidas | FR7.3 | B3 | B3 só com respostas simuladas |
| 6 | Publicar a API alterada | contrato de B1 | B1 contra a API publicada | B1 verificado só localmente |

## Outras dependências

| Item | Dono | Bloqueia | Se atrasar |
|---|---|---|---|
| Serviço de hospedagem gratuito do site e endereço publicado | você, em Infrastructure Design | B1 (publicação) e a origem liberada no CORS | B1 verificado só localmente |
| Ferramenta de front-end, de testes e de estilo escolhida | nas etapas de requisitos técnicos | B1 | B1 não começa |
| Permissão de uso do texto bíblico (arquivo `nvi.json`) | você | publicar o texto, em B2 | publicar B2 sem o texto não faz sentido; adiar a publicação |
| API publicada acordando depois de parada | a hospedagem da API | verificação de B1 | repetir a verificação |
