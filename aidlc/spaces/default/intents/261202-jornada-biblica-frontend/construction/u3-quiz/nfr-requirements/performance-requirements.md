# Requisitos de Desempenho e Qualidade de Uso — u3-quiz

Base: `requirements` (NFR1 a NFR4), `functional-spec` e `frontend-components` de u3-quiz, `contract-summary` (contratos 1 e 3) e os requisitos da parte u1-conta, que esta parte reaproveita sem reescrever (ApiClient, tempos, tema, componentes de estado). Cada requisito detalhado herda o ID do requisito de origem e acrescenta um número. Não houve pergunta a você nesta etapa: não há decisão nova de desempenho, só a aplicação dos mesmos limites às três chamadas do quiz.

## Retorno visual em chamadas à API (NFR1)

| ID | Requisito | Como medir |
|---|---|---|
| NFR1.1 | Cada uma das três chamadas do quiz (carregar a rodada, enviar a resposta, ler a pontuação) mostra o indicador de carregando quando passa de 1 s, usando o aviso `loading` do ApiClient da u1-conta; o envio da resposta mostra o indicador no botão desde o clique, sem esperar 1 s | Teste com resposta simulada atrasada em 1,2 s em cada chamada: o indicador aparece só no lugar daquela chamada; teste do botão "Responder" com o indicador imediato |
| NFR1.2 | Passados 5 s sem resposta, o lugar da chamada mostra "A conexão está demorando. Aguarde um instante."; no envio da resposta, o aviso aparece logo abaixo do botão (`EstadoDaChamada` em `slow`), e antes disso só o indicador do próprio botão, sem um segundo "Carregando…" | Teste com resposta atrasada em 5,2 s nas três chamadas; no envio, teste que aos 1,2 s não há segundo "Carregando…" |
| NFR1.3 | Aos 60 s a chamada é cancelada e o lugar dela mostra o erro com "Tentar de novo"; o botão repete só aquela chamada (carregar a rodada, a mesma resposta, ou a pontuação) | Teste com resposta que nunca chega, com relógio simulado, nas três chamadas; o erro da pontuação não apaga o acerto, e o erro do envio mantém a alternativa escolhida |
| NFR1.4 | Uma resposta é enviada uma só vez por clique: o segundo clique em "Responder" ou em "Tentar de novo" enquanto há envio em andamento não faz outra chamada; e uma resposta de chamada que chega depois de a pessoa sair da tela ou de começar uma rodada nova nunca aparece sobre a rodada atual | Teste com dois cliques seguidos (e com `Enter` repetido): uma só chamada `POST`; teste que sai da tela e começa outra rodada com a primeira resposta pendente: só a segunda vale |

Os limites de 1 s, 5 s e 60 s são os da configuração única do ApiClient (u1-conta); esta parte não define tempos próprios. O ApiClient não repete sozinho uma chamada que grava (contrato): a repetição é sempre um clique em "Tentar de novo".

## Navegadores e telas (NFR2, NFR3)

| ID | Requisito | Como medir |
|---|---|---|
| NFR2.1 | O quiz funciona nas duas últimas versões estáveis de Chrome, Edge e Firefox, sem recurso exclusivo de um deles | Verificação manual da rodada completa (carregar, escolher, responder certo e errado, avançar, ver resultado, jogar de novo) nos três navegadores |
| NFR3.1 | A partir de 1024 px de largura não há rolagem horizontal em T6 nem em T7 | Verificação manual em 1024 px e 1440 px; teste automático não exigido |
| NFR3.2 | Em 1440 px ou mais, o conteúdo fica limitado a 1140 px e centralizado, com o cartão central de T6 e T7 | Verificação manual (o limite de 1140 px é do tema da u1-conta) |

Abaixo de 1024 px não há desenho próprio, conforme `requirements`.

## Acessibilidade básica (NFR4)

| ID | Requisito | Como medir |
|---|---|---|
| NFR4.1 | Contraste de texto de pelo menos 4,5:1, inclusive nas caixas de acerto (verde) e de erro (vermelha), na alternativa escolhida, na certa e na errada, e nos botões desativados ou em envio. O quiz não usa a opacidade reduzida do Bootstrap: o "Responder" desativado ou em envio tem fundo sólido `#5c636a` com texto branco, e as alternativas travadas usam `aria-disabled` (sem o atributo `disabled`), mantendo a cor do texto e a ordem de Tab | Pares conferidos por conta (razão): botão ativo branco sobre `#0a58ca` 6,4; desativado ou em envio branco sobre `#5c636a` 6,1; alternativa `#212529` sobre branco 15,4; escolhida `#212529` sobre `#cfe2ff` 11,7; certa e caixa verde `#0a3622` sobre `#d1e7dd` 10,4; errada e caixa vermelha `#58151c` sobre `#f8d7da` 10,2. Teste de que as alternativas travadas não têm `disabled`; o Lighthouse não vê controles desativados, por isso a conferência é por conta e visual |
| NFR4.2 | A rodada inteira é utilizável só pelo teclado, com foco sempre visível: setas escolhem a alternativa, Espaço ou Enter aciona os botões, e o foco vai ao título da pergunta ao avançar, à caixa de resultado depois da resposta e ao título "Fim da rodada" no resultado. Quando um botão acionado some, o foco não cai no começo da página: no "Tentar de novo" do envio, vai ao botão "Responder"; no da pontuação, ao título "Fim da rodada"; no "Jogar de novo" e no "Tentar de novo" da rodada, ao título "Quiz" e, quando a rodada carrega, ao título da pergunta 1 | Percurso manual só com o teclado; testes que conferem o elemento focado em cada transição, inclusive depois de cada "Tentar de novo" e de "Jogar de novo" |
| NFR4.3 | O grupo de alternativas tem o nome da pergunta e cada alternativa tem rótulo; "Pergunta n de N" acompanha uma barra de progresso com nome; o resultado da resposta é anunciado (região de status) e nunca é só cor: sempre ícone e texto ("Certo!", "Errado...", "Certa", "Sua resposta") | Testes com a consulta por papel e nome (grupo de opções, barra de progresso, status); auditoria sem falha de rótulo |
| NFR4.4 | Idioma da página em português do Brasil e link "Pular para o conteúdo", já existentes no AppShell da u1-conta, continuam valendo | Teste de presença no AppShell já existente; nada a acrescentar nesta parte |

## Orçamento

Sem orçamento de tamanho do pacote nem de tempo de abertura: não há requisito de origem. Esta parte não acrescenta dependência (ver `tech-stack-decisions.md`).
