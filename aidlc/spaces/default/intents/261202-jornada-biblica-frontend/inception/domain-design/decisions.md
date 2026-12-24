# Registro de Decisões de Arquitetura

Base: `requirements`, `stories`, `team-practices` e `components.md`.

## ADR-001: Organizar o front-end por área

- **Context**: uma pessoa, pouca experiência em front-end, três áreas com histórias próprias.
- **Decision**: AccountArea, BibleArea, QuizArea, com AppShell, ApiClient, SessionStore e SharedUi como base.
- **Consequences**: cada história fica em um lugar; há um pouco mais de estrutura do que o mínimo. Segurança: o token fica em um só componente.
- **Alternatives Rejected**: por tipo de arquivo (espalha cada história por várias pastas); um módulo único (cresce sem fronteiras e dificulta testar).

## ADR-002: Uma única porta para a API

- **Context**: endereço vindo de variável de ambiente, limites de tempo comuns e recusas que a API devolve com o mesmo código 400.
- **Decision**: só o ApiClient chama a API e classifica as recusas.
- **Consequences**: regras em um lugar e fáceis de testar; o ApiClient depende das mensagens de texto da API, que podem mudar. Segurança: o token só é enviado ao endereço configurado.
- **Alternatives Rejected**: cada área chamar a API direto (regras repetidas e fáceis de divergir).

## ADR-003: Guardar o token no armazenamento local do navegador

- **Context**: FR2.6 pede continuar conectado entre visitas; a API entrega um token no corpo da resposta.
- **Decision**: guardar o token no armazenamento local, sem outros dados.
- **Consequences**: simples e sem mudar a API. Um código malicioso injetado na página conseguiria ler o token; reduzimos o risco exibindo os textos da API como texto, não usando scripts de terceiros além das bibliotecas do projeto e limitando as origens por CORS. Aceitável para um projeto sem usuários reais; reavaliar se isso mudar.
- **Alternatives Rejected**: armazenamento da aba (perde a sessão ao fechar, contraria FR2.6); cookie protegido pela API (mais seguro, mas exige mudar login, CORS e proteção contra falsificação de requisição).

## ADR-004: A API decide o acerto e só revela a certa depois

- **Context**: o jogador precisa ver a alternativa certa sem que ela chegue antes da resposta.
- **Decision**: a lista de perguntas continua sem a alternativa certa; a resposta ao envio traz acerto e alternativa certa.
- **Consequences**: sem gabarito no navegador antes da hora; exige mudar uma rota da API. Segurança: a certa só aparece depois de a resposta ser gravada.
- **Alternatives Rejected**: enviar a certa junto das perguntas (expõe o gabarito); rota separada para consultar a certa (mais uma rota e uma regra para proteger).

## ADR-005: A rodada vive só na memória

- **Context**: cada resposta já é gravada na hora pela API, e depois de um login expirado começa uma rodada nova.
- **Decision**: não persistir a rodada no navegador.
- **Consequences**: menos estado e menos erros; recarregar a página perde o placar da rodada, mas não a pontuação. Segurança: nenhum dado do quiz fica guardado.
- **Alternatives Rejected**: guardar a rodada no navegador (retomada que ninguém pediu e que pode ficar inconsistente).
