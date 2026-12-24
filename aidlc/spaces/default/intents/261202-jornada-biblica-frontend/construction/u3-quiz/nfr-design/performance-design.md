# Desenho de Desempenho e Qualidade de Uso — u3-quiz

Base: `performance-requirements`, `security-requirements`, `tech-stack-decisions`, `functional-spec` e `contract-summary` de u3-quiz. Reaproveita o ApiClient, o `EstadoDaChamada` e o tema da u1-conta. Não houve pergunta a você nesta etapa.

## Máquina de estados da rodada (NFR1.4)

O estado da rodada fica num redutor puro (`src/quiz/rodada.js`), usado com `useReducer`. Toda mudança passa por uma ação; uma ação que não vale na fase atual é ignorada.

| Campo | Conteúdo |
|---|---|
| `rodada` | número da rodada, sobe a cada "Jogar de novo" e a cada nova tentativa de carregar |
| `fase` | `carregando`, `jogando`, `sem-perguntas`, `erro-rodada`, `resultado` |
| `perguntas`, `posicao` | lista recebida (até 3) e índice da atual |
| `fasePergunta` | `escolhendo`, `enviando`, `respondida`, `falhou`, `ja-respondida` |
| `escolha` | índice da alternativa ou nenhum |
| `certa` | índice da certa informado pela API, ou nenhum |
| `resultados` | um item por pergunta resolvida: `acertou`, `errou` ou `fora-da-conta` |
| `aviso` | `loading` ou `slow` da chamada em andamento, ou nenhum |

Cada ação que vem de uma chamada leva o número da rodada e a posição em que foi feita. Se não baterem com o estado atual, a ação é ignorada: resposta atrasada nunca aparece sobre a rodada atual. Sair da tela desmonta a área, e o React descarta o que chegar depois.

O efeito que carrega a rodada (e o da pontuação) tem limpeza com uma marca `cancelado`, como o `useApiList`: no modo estrito do React saem dois `GET` com o mesmo número de rodada, e só o último pode mudar o estado, para que uma falha do primeiro não esconda o sucesso do segundo.

## Chamadas e avisos (NFR1.1 a NFR1.3)

| Chamada | Quem dispara | Enquanto espera | Falha |
|---|---|---|---|
| Carregar a rodada | um efeito que depende só de `rodada`; o estado inicial já é `carregando`, e o efeito só muda estado nos retornos assíncronos | 1 s: "Carregando…"; 5 s: aviso de demora (`EstadoDaChamada`) | `erro-rodada` com "Tentar de novo", que sobe `rodada` |
| Enviar resposta | somente o clique em "Responder" ou em "Tentar de novo" | indicador no botão desde o clique; aos 5 s, `EstadoDaChamada` em `slow` abaixo do botão; o aviso `loading` é ignorado | `falhou`: escolha mantida e "Tentar de novo" |
| Pontuação | a linha da pontuação, montada só na fase `resultado` | os mesmos avisos, só na linha | só a linha vira erro com "Tentar de novo" |

Os tempos (1 s, 5 s, 60 s) são os do ApiClient; a área não cria temporizador próprio. `session-expired` não muda nada na área, porque a base já está trocando de tela.

## Envio único (NFR1.4, NFR5.10)

Antes de chamar a API, o manipulador do clique liga uma trava numa referência (`useRef`), que vale imediatamente, sem esperar a próxima renderização. Clique ou tecla repetidos com a trava ligada não fazem nada. A trava desliga num `finally`, aconteça o que acontecer com a chamada, e um erro inesperado no envio leva a pergunta à fase `falhou`, nunca a deixa presa em `enviando`. Nenhum `POST` sai de um efeito, então o modo estrito do React não duplica o envio.

## Layout (NFR3.1, NFR3.2, NFR2.1)

Um cartão central de largura máxima de cerca de 720 px dentro do contêiner do tema (limite de 1140 px); alternativas em blocos de largura total, com quebra de linha em textos longos. Só recursos padrão de HTML, CSS e JavaScript, sem recurso exclusivo de um navegador.

## Contraste (NFR4.1)

A folha `src/quiz/quiz.css` define cores sólidas para os estados, sem usar a opacidade do Bootstrap:

| Estado | Cores |
|---|---|
| Botão de ação desativado, em envio ou parado após falha (`disabled` ou `aria-disabled`) | branco sobre `#5c636a`, opacidade 1 |
| Alternativa, livre ou travada | `#212529` sobre branco; travada usa `aria-disabled` nos botões de rádio, nunca `disabled`, sem opacidade reduzida (o redutor ignora a escolha fora de `escolhendo`) |
| Escolhida | `#212529` sobre `#cfe2ff` |
| Certa e caixa de acerto | `#0a3622` sobre `#d1e7dd` |
| Errada e caixa de erro | `#58151c` sobre `#f8d7da` |

## Foco e anúncio (NFR4.2, NFR4.3)

Cada manipulador que muda a tela, e cada retorno de chamada que muda a tela (resposta do envio, rodada carregada depois de um pedido da pessoa), anota numa referência para onde o foco deve ir; um efeito, depois da renderização, move o foco e apaga a anotação. Os títulos "Quiz", da pergunta e "Fim da rodada" têm `tabIndex={-1}`. Abrir a tela não move o foco.

| Momento | Destino |
|---|---|
| Resposta chegou, ou "já respondida" | caixa de resultado (`role="status"`, `tabIndex={-1}`) |
| "Próxima pergunta" | título da pergunta |
| "Ver resultado" | título "Fim da rodada" |
| "Jogar de novo" ou "Tentar de novo" da rodada | título "Quiz"; quando a rodada carrega, título da pergunta 1, se o foco ainda estiver no título "Quiz" |
| "Tentar de novo" do envio | botão de ação |
| "Tentar de novo" da pontuação | título "Fim da rodada" |

O botão de ação continua na tela em `enviando` e em `falhou`, com `aria-disabled`, para não perder o foco. Na falha, a caixa de erro com "Tentar de novo" vem logo depois do botão na ordem de Tab (ajuste de ordem em relação à hierarquia de `frontend-components`). "Pergunta n de N" é o título da pergunta, seguido de `<progress value max>` com nome "Progresso da rodada"; as alternativas ficam num `fieldset` cuja legenda é o texto da pergunta. "Pular para o conteúdo" e o idioma (NFR4.4) já vêm do AppShell.

## Alternativas consideradas

| Decisão | Rejeitada | Motivo |
|---|---|---|
| Trava de envio numa referência | Só o estado `enviando` | o estado muda na renderização seguinte; a referência protege também contra dois eventos antes dela |
| Gancho próprio e pequeno para a pontuação | Extrair `useApiList` da Bíblia para a base | o gancho é de listas; mudar a Bíblia já aprovada não compensa |
