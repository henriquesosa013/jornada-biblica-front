# Requisitos de Segurança — u1-conta

Base: `requirements` (NFR5), `functional-spec` de u1-conta, `contract-summary`, `decisions` (ADR-003) e `nfr-requirements-questions.md`.

## Autenticação e sessão

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.1 | A senha nunca é guardada no navegador, nem escrita em log ou mensagem de erro; só segue no corpo do cadastro e do login | Teste: após login, nada no armazenamento contém a senha; teste de que mensagens de erro não repetem a senha |
| NFR5.2 | O token é a única informação de sessão guardada, no armazenamento local do navegador | Teste do SessionStore: só a chave do token é gravada |
| NFR5.3 | O token só é enviado ao endereço da API configurado | Teste com chamada para outro endereço: sem cabeçalho de autorização |
| NFR5.4 | Em caso de recusa do token, o token é apagado na hora | Teste do fluxo F6 |
| NFR5.5 | O site publicado só aceita um endereço de API com HTTPS; em desenvolvimento local, é permitido HTTP | Teste da leitura da configuração: construção de produção com endereço HTTP falha |

## Proteção do conteúdo exibido

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.6 | Tudo que vem da API (mensagens, nomes, textos) é exibido como texto, nunca como código | Teste com valor contendo marcação: aparece literalmente; verificação de que o código não usa inserção de HTML bruto |
| NFR5.7 | Nenhum script de terceiros é carregado pela página, além das bibliotecas do próprio projeto | Verificação do build: sem referências externas em scripts |
| NFR5.8 | Dependências fixadas por arquivo de travamento, com auditoria de vulnerabilidades rodada antes de integrar | O arquivo de travamento está versionado; a auditoria passa sem vulnerabilidade alta ou crítica |

## Ameaças consideradas

| Ameaça | Resposta |
|---|---|
| Roubo do token por código injetado na página (XSS) | NFR5.6 a NFR5.8. O CORS não protege disso: ele só controla quais origens o navegador deixa chamar a API. O risco restante do token no armazenamento local (ADR-003) é aceito para um projeto sem usuários reais além de testadores, e deve ser reavaliado se isso mudar |
| Vazamento do token para outro servidor | NFR5.3 |
| Senha exposta | NFR5.1 |
| Sessão que não termina | NFR5.4; a validade do token depende da configuração da API, hoje desconhecida |

## Pontos em aberto

- Validade do token, definida pela API.
- O cadastro hoje devolve a senha e pode não responder em falha; a correção é tarefa da API (`external-dependency-map`) e não depende desta parte.
