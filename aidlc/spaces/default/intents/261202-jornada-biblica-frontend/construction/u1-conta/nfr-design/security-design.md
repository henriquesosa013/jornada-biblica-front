# Desenho de Segurança — u1-conta

Base: `security-requirements`, `functional-spec`, `tech-stack-decisions`, `contract-summary`, `decisions` (ADR-003) e `nfr-design-questions.md`.

## Correção sobre a ADR-003

A ADR-003 (`decisions.md`, Domain Design) cita "limitando as origens por CORS" como redução do risco de roubo do token. Isso está incorreto: o CORS só controla quais sites o navegador deixa chamar a API; um código malicioso injetado no próprio site roda na origem permitida e pode ler o token do armazenamento local. As mitigações válidas estão abaixo. O texto da ADR-003 não foi reescrito por ser um documento já aprovado; esta correção vale no lugar dele.

## Sessão e token (NFR5.1 a NFR5.5)

| Requisito | Solução |
|---|---|
| NFR5.1 | O formulário mantém a senha só em memória da tela; ela vai no corpo de `POST /register` e `POST /login` e não é gravada em armazenamento, em log, em URL nem em mensagem de erro; ao falhar o login, o campo de senha é limpo |
| NFR5.2 | O SessionStore grava uma única chave, o token; nenhum outro dado do usuário é guardado |
| NFR5.3 | O ApiClient monta a URL a partir do endereço configurado e só anexa o cabeçalho de autorização quando a origem da URL final é igual à do endereço configurado; qualquer outra origem é recusada antes de enviar |
| NFR5.4 | O SessionStore mantém um número de geração, somado a cada `start` e a cada `end`. Cada chamada do ApiClient anota a geração e o token usados ao sair. Ao receber `session-expired`, o ApiClient pede `end(rejected-token, geração anotada)`, e o SessionStore só encerra se a geração anotada for igual à atual (comparar e limpar); caso contrário ignora, o que cobre uma segunda recusa simultânea e também uma resposta atrasada de uma sessão antiga, que não derruba uma sessão nova. O `returnTo` é gravado pelo AppShell apenas na passagem de `signed-in` para `signed-out` por `rejected-token`; como os pedidos seguintes encontram `signed-out`, nada o sobrescreve. No `logout` também soma a geração, e as chamadas pendentes são abortadas ao encerrar a sessão. Um teste com duas chamadas simultâneas recusadas confere um único fim de sessão e um único `returnTo`, e outro teste confere que uma recusa de uma sessão antiga não encerra uma nova |
| NFR5.5 | Há dois modos de construção: o local (usado pelo comando `verify` e no desenvolvimento), que aceita `http://localhost`, e o de publicação (`build:publish`, escolhido pelo modo de construção do Vite, e não pela presença de `localhost`), que lê a configuração no arquivo de configuração do Vite, antes de gerar qualquer arquivo, e falha com a mensagem "VITE_API_URL precisa começar com https:// na publicação" se o endereço da API não for `https`; a ausência da variável falha com "VITE_API_URL não foi definida" (NFR6.1). Além disso, em tempo de execução, o ApiClient recusa chamar um endereço `http` quando a página foi aberta por `https` (o navegador bloquearia de qualquer forma) |

## Conteúdo exibido (NFR5.6, NFR5.7)

| Requisito | Solução |
|---|---|
| NFR5.6 | Tudo que vem da API entra nas telas como texto, pelo mecanismo padrão do React, que escapa o conteúdo; a regra de estilo proíbe a inserção de HTML bruto (`dangerouslySetInnerHTML`) e a verificação de estilo bloqueia a integração |
| NFR5.7 | Nenhum script, fonte ou folha de estilo externa na página: as bibliotecas vêm do pacote do projeto; um passo do comando `verify`, depois da construção, procura `http://` e `https://` no `index.html` e nos arquivos gerados (HTML, CSS e JavaScript), exceto o endereço da API configurado, e falha se achar |

## Cadeia de dependências (NFR5.8)

| Requisito | Solução |
|---|---|
| NFR5.8 | Arquivo de travamento versionado e instalação a partir dele (`npm ci`). A auditoria (`npm audit --audit-level=high`) é um passo do comando `verify`, e o `verify` roda antes de integrar; falha em vulnerabilidade alta ou crítica bloqueia a integração. O CI Pipeline, quando existir, roda o mesmo `verify`. Sem rede, o passo falha e avisa que não conseguiu auditar, em vez de passar em silêncio |

## Cadastro (NFR5.1)

O ApiClient descarta o corpo da resposta de `POST /register`, que na API atual repete a senha enviada, e devolve só `ok`; assim a senha não chega a nenhuma tela nem a nenhum registro, mesmo antes da correção na API.

## Em aberto

- Cabeçalhos de segurança do site (por exemplo, política de conteúdo, CSP) dependem do serviço de hospedagem; serão definidos em Infrastructure Design.
- Validade do token: configuração da API desconhecida.
- Alternativa de longo prazo se houver usuários reais: cookie protegido emitido pela API, que tira o token do alcance de scripts da página.
