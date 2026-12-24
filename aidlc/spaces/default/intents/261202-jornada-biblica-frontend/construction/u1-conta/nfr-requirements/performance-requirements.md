# Requisitos de Desempenho e Qualidade de Uso — u1-conta

Base: `requirements` (NFR1 a NFR4), `functional-spec` de u1-conta, `contract-summary` e `nfr-requirements-questions.md`. Cada requisito detalhado herda o ID do requisito de origem e acrescenta um número.

## Retorno visual em chamadas à API (NFR1)

| ID | Requisito | Como medir |
|---|---|---|
| NFR1.1 | Toda chamada à API que passa de 1 s mostra um indicador de carregando | Teste com resposta simulada atrasada em 1,2 s: o indicador aparece |
| NFR1.2 | Passados 5 s sem resposta, aparece "A conexão está demorando. Aguarde um instante." | Teste com resposta atrasada em 5,2 s |
| NFR1.3 | Aos 60 s a chamada é cancelada e aparece o erro com "Tentar de novo" | Teste com resposta que nunca chega, com relógio simulado |
| NFR1.4 | Enquanto um envio está em andamento, o botão fica desativado e um segundo clique não envia de novo | Teste com dois cliques seguidos: uma só chamada |

Esses limites ficam em uma única configuração do ApiClient, para ajustar depois de medir a API publicada (hipótese de demora na primeira chamada, ainda não verificada).

## Navegadores e telas (NFR2, NFR3)

| ID | Requisito | Como medir |
|---|---|---|
| NFR2.1 | Funciona nas duas últimas versões estáveis de Chrome, Edge e Firefox | Verificação manual de cada fluxo da parte nos três navegadores na hora do ponto de verificação |
| NFR3.1 | A partir de 1024 px de largura não há rolagem horizontal em nenhuma tela da parte | Verificação manual em 1024 px e 1440 px; teste automático não exigido |
| NFR3.2 | Em 1440 px ou mais, o conteúdo fica limitado a 1140 px e centralizado | Verificação manual |

Abaixo de 1024 px não há desenho próprio, conforme `requirements`.

## Acessibilidade básica (NFR4)

| ID | Requisito | Como medir |
|---|---|---|
| NFR4.1 | Contraste de texto de pelo menos 4,5:1 | Cores do tema conferidas; auditoria do navegador (Lighthouse) sem falha de contraste |
| NFR4.2 | Menu, formulários e botões utilizáveis só pelo teclado, com foco sempre visível | Percurso manual de cada fluxo só com o teclado |
| NFR4.3 | Todo campo tem rótulo visível ligado a ele; erros ligados ao campo | Testes com a consulta por rótulo; auditoria sem falha de rótulo |
| NFR4.4 | Idioma da página em português do Brasil e link "Pular para o conteúdo" | Teste de presença |
