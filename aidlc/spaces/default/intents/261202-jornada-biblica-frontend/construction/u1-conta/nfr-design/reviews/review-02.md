## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-11T00:09:55Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/performance-design.md > Telas e navegadores, linha NFR3.2 | O desenho diz que 1140 px é "o valor padrão do contêiner do Bootstrap em telas grandes". No Bootstrap 5 (o usado com React Bootstrap) o contêiner padrão em 1400 px ou mais (xxl) tem 1320 px; 1140 px vale só de 1200 a 1399 px. Sem ajuste, o requisito NFR3.2 (conteúdo limitado a 1140 px em 1440 px ou mais) não é cumprido, e a verificação manual em 1440 px falharia. | Trocar a solução por um ajuste explícito: sobrescrever o tamanho máximo do contêiner para xxl em 1140 px no tema único (variável de tamanhos de contêiner do Bootstrap), ou usar um contêiner próprio com `max-width: 1140px`; corrigir a justificativa. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > Sessão e token, linha NFR5.5 (e tech-stack-decisions NFR7.4) | A solução diz "a leitura da configuração, ao construir para produção, exige https", sem dizer onde a checagem roda. Se for um módulo lido no navegador, ela falha na execução do site publicado, não na construção. Além disso, o comando único `verify` (NFR7.4) inclui a construção do site, e o endereço de desenvolvimento é `http://localhost`: um `verify` local em modo de produção falharia por causa desta regra, ou a regra seria contornada. O desenho não resolve esse conflito. | Definir o ponto da checagem (por exemplo, no `vite.config` usando o modo de construção, falhando antes de gerar os arquivos), o que decide "produção" (modo, não a presença de `localhost`), e como o `verify` roda a construção sem quebrar: modo próprio para o `verify` local ou endereço https de teste. Incluir a mensagem de falha esperada (NFR6.1). | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > Sessão e token, linha NFR5.4 | "Uma única vez mesmo com várias chamadas simultâneas, sem sobrescrever a tela de origem" é só o resultado desejado; nenhum mecanismo é dado. Hoje cada resposta `session-expired` pede `end(rejected-token)`, e a segunda grava `returnTo` já em `/login`, perdendo a rota original (F6 passo 3). Há também a corrida em que uma chamada antiga, feita com o token velho, volta recusada depois de um novo login e encerra a sessão nova. | Especificar: `end` idempotente (só age se o estado for `signed-in`, e só então o AppShell grava `returnTo`); a recusa só vale se o token usado na chamada for o token atual (comparar o token enviado com o guardado); dizer se as chamadas pendentes são abortadas ao encerrar. Acrescentar um teste com duas chamadas simultâneas recusadas. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > Cadeia de dependências (NFR5.8) e Conteúdo exibido (NFR5.7) | A coluna de solução diz que `npm audit` e a procura de referências externas "bloqueiam a integração", mas o CI ainda não foi escolhido (tech-stack-decisions, pontos em aberto) e `verify` (NFR7.4) não é declarado como o lugar onde esses passos rodam. A "verificação do build procura referências externas" não diz o que é verificado (HTML gerado, CSS com `@import` ou fontes externas). | Declarar que `npm audit --audit-level=high` e a checagem de referências externas (procura de `http(s)://` em `index.html` e nos arquivos gerados, exceto o endereço da API) fazem parte do `verify`; se o CI ainda não existe, dizer que o bloqueio é o `verify` local antes da integração. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/logical-components.md > Domínios de falha, linhas "Armazenamento local indisponível" e "Erro em uma área" | A primeira promete login "em memória" quando o armazenamento falha, comportamento que o functional-spec (`start` grava o token) e NFR5.2 não preveem. A segunda diz que "um erro não derruba o menu", mas nenhum limite de erro de renderização (error boundary) é projetado; no React, um erro de renderização numa área derruba a árvore inteira. | Ou projetar um limite de erro por área no AppShell e o plano B em memória do SessionStore (com tratamento de exceção na gravação), ou retirar as duas promessas do desenho. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/performance-design.md > Retorno visual em chamadas, linha NFR1.1 \| security-design.md > NFR5.1 | O functional-spec F2 passo 3 mostra o indicador de carregando assim que o botão é desativado no envio, mas o desenho só emite `loading` aos 1 s. O NFR5.1 também não diz que o corpo da resposta de `POST /register` (que a API hoje devolve com a senha, segundo security-requirements) é descartado pelo ApiClient. | Alinhar com F2 (indicador no botão desde o envio, indicador de página aos 1 s) e acrescentar que o ApiClient descarta o corpo de `/register` em sucesso e não o registra em log. | Resolved (reviewer) |
| R-07 | Major | aidlc/spaces/default/intents/261202-jornada-biblica-frontend/construction/u1-conta/nfr-design/security-design.md > NFR5.7 | O passo do `verify` "procura `http://` e `https://` no `index.html` e nos arquivos gerados (HTML, CSS e JavaScript), exceto o endereço da API" falha sempre. O CSS do Bootstrap embute SVGs com `http://www.w3.org/2000/svg`, e os pacotes de React e outras bibliotecas costumam trazer URLs de documentação em texto. Esses textos não são recursos externos carregados, então a regra bloqueia a integração por falso positivo e o desenvolvedor teria de adivinhar a exceção. | Trocar a busca por uma que ache só referências carregáveis: atributos `src` e `href` com `http(s)://` em `index.html` e `url(http...)` ou `@import` no CSS. Ou manter a busca ampla e listar as exceções permitidas, como o namespace `http://www.w3.org/`. | New |

> R-01 Reviewer note: NFR3.2 agora sobrescreve o contêiner para 1140 px nas faixas `xl` e `xxl`, no arquivo de tema, com teste de estilo que confere o valor.

> R-02 Reviewer note: NFR5.5 define dois modos de construção escolhidos pelo modo do Vite (não por `localhost`), onde a checagem roda (arquivo de configuração do Vite, antes de gerar arquivos), as duas mensagens de falha e a recusa em tempo de execução. O `verify` usa o modo local e não quebra com `http://localhost`.

> R-03 Reviewer note: NFR5.4 traz número de geração com comparar-e-limpar, `returnTo` gravado só na transição `signed-in` para `signed-out`, abortamento de chamadas pendentes e testes para as duas corridas.

> R-04 Reviewer note: NFR5.7 e NFR5.8 agora dizem onde cada verificação roda (passos do `verify`) e o que é buscado. A busca de NFR5.7 ganhou um defeito novo, registrado abaixo.

> R-05 Reviewer note: logical-components descreve o fallback em memória do SessionStore e o error boundary por área montado no AppShell, com teste para o fallback.

> R-06 Reviewer note: NFR1.4 mostra o indicador desde o clique, com guarda de envio na ação. A seção Cadastro descarta o corpo de `POST /register`.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Sensores do estágio | Nenhuma ferramenta própria de validação; não há código-fonte | Revisão feita por leitura e rastreamento dos requisitos NFR |

### Summary

As seis findings anteriores foram resolvidas nos artefatos editados. Resta uma Major nova, a busca de NFR5.7, que reprovaria o `verify` por falso positivo e precisa de ajuste, mas o total fica dentro do limite para READY.
