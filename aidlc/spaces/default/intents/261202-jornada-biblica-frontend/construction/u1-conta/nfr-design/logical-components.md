# Componentes Lógicos — u1-conta

Base: `performance-design`, `security-design`, `functional-spec`, `components`, `tech-stack-decisions` e `nfr-design-questions.md`. Esta parte é uma aplicação que roda no navegador; não há servidor próprio.

## Inventário

| Componente lógico | Onde roda | Onde os padrões de NFR se aplicam |
|---|---|---|
| Aplicação web (AppShell, AccountArea, SharedUi) | navegador da pessoa | NFR1.4, NFR4.1 a NFR4.4, NFR5.6 |
| ApiClient | navegador | NFR1.1 a NFR1.3, NFR5.3 |
| SessionStore | navegador (armazenamento local) | NFR5.1, NFR5.2, NFR5.4 |
| Configuração de ambiente | construção do site | NFR5.5 e configuração do endereço da API |
| Arquivos estáticos publicados | serviço de hospedagem (a definir) | HTTPS (NFR5.5), cabeçalhos (em aberto) |
| API Jornada Bíblica | servidor existente, fora desta parte | CORS, validade do token, respostas |

## Domínios de falha e raio de impacto

| Falha | Alcance | Resposta |
|---|---|---|
| API lenta ou fora do ar | todas as chamadas | Aviso de demora e erro com "Tentar de novo"; telas que não usam a API continuam funcionando |
| Token recusado | só a sessão da pessoa | Fim da sessão e volta à tela com novo login |
| Armazenamento local indisponível | a sessão não persiste | O SessionStore tenta gravar o token e, se o navegador recusar, guarda o token só em memória: a pessoa entra e usa o site, mas perde o login ao recarregar. Um teste simula o armazenamento recusando a gravação |
| Erro em uma área | só aquela área | Cada área (conta, Bíblia, quiz) fica dentro de uma proteção contra erro de tela (error boundary) montada no AppShell: um erro inesperado mostra "Algo deu errado nesta área." com link para a página inicial, e o menu continua funcionando |

## Recursos compartilhados

- Tema e configuração do ApiClient são compartilhados por todas as áreas e vêm da parte u1-conta.
- O armazenamento local guarda uma só chave (o token).
