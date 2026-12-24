# Componentes de Tela — u3-quiz

Base: `functional-spec.md`, `components` (QuizArea), `mockups` (T6 e T7), `interaction-spec`, `design-system-mapping` e `accessibility-checklist`, mais a base da u1-conta (ApiClient, SharedUi e o registro de áreas). Descrição em termos de componentes, sem escolha de tecnologia nova.

## Hierarquia

```
Área Quiz (rota /quiz, protegida)
  |-- Título "Quiz"
  |-- fase carregando / erro-rodada  -> EstadoDaChamada
  |-- fase sem-perguntas             -> Mensagem + botão "Ir para a Bíblia"
  |-- fase jogando
  |     |-- Cabeçalho da pergunta ("Pergunta n de N" + barra de progresso)
  |     |-- Texto da pergunta
  |     |-- Alternativas (seleção única)
  |     |-- Aviso do resultado (Certo! / Errado... / já respondida)
  |     |-- Erro de envio (EstadoDaChamada, com "Tentar de novo")
  |     |-- Botão de ação ("Responder", "Próxima pergunta" ou "Ver resultado")
  |-- fase resultado
        |-- "Fim da rodada" + acerto "Você acertou X de N"
        |-- Linha da pontuação (EstadoDaChamada próprio)
        |-- Botões "Jogar de novo" e "Voltar ao início"
```

Reusa `EstadoDaChamada` e `AvisoNaTela` da base compartilhada.

## Componentes

### Área Quiz
- **Entradas**: o ApiClient da base; a sessão (a rota já é protegida pela base).
- **Estado**: fase da rodada, lista de perguntas, posição, alternativa escolhida, fase da pergunta, resultado de cada pergunta, estado da chamada de rodada e da de pontuação. Um contador de rodada descarta respostas de chamadas antigas (Q6 do `functional-spec`).
- **Interação**: abrir carrega a rodada; os botões movem as fases; "Tentar de novo" repete a chamada da fase.
- **Acessibilidade**: um título principal ("Quiz") com o foco indo para o título da pergunta ao avançar.

### Cabeçalho da pergunta
- **Entradas**: posição atual e total.
- **Conteúdo**: "Pergunta n de N" e uma barra de progresso com valor atual e máximo (nome acessível "Progresso da rodada").
- **Acessibilidade**: o cabeçalho é um título de seção focável por programa; a barra tem papel de barra de progresso.

### Alternativas
- **Entradas**: alternativas recebidas, a escolhida, a fase da pergunta, a certa (depois de responder).
- **Estados**: livres (clicáveis), escolhida, travadas (enviando, respondida, falhou, já respondida), certa e errada depois da resposta.
- **Interação**: grupo de opções de seleção única (`radio`) em blocos clicáveis; travadas, não aceitam mudança.
- **Teclado**: Tab entra no grupo; setas mudam a opção; Espaço escolhe.
- **Acessibilidade**: o grupo tem o nome da pergunta (`fieldset` e legenda, ou `radiogroup` com nome); o estado certo e errado vem em texto e ícone ("Certa", "Sua resposta"), nunca só em cor.

### Aviso do resultado
- **Variantes**: acerto (verde, ícone de marca, "Certo!"), erro (vermelho, ícone de xis, "Errado. A resposta certa é: <texto>."), já respondida ("Essa pergunta já tinha sido respondida.").
- **Acessibilidade**: região de status (`role="status"`, `aria-live="polite"`) focável por programa; recebe o foco quando o retorno da resposta chega (`interaction-spec`), e o botão de ação é o próximo item de Tab; sempre com texto.

### Botão de ação
- **Estados**: "Responder" (desativado sem escolha; com indicador e desativado em `enviando`), "Próxima pergunta" (depois de respondida ou já respondida) e "Ver resultado" (na última pergunta).
- **Interação**: a ação ignora cliques enquanto há envio em andamento (proteção na ação, não só no botão). Durante o envio o botão usa `aria-disabled` e não `disabled`, para não perder o foco.

### Erro de envio
- **Estados**: caixa de erro comum com "Tentar de novo" (`EstadoDaChamada` em `error`), mostrada junto das alternativas travadas e da escolha marcada.

### Sem perguntas
- **Conteúdo**: "Você já respondeu todas as perguntas. Que tal ler um capítulo?" e o botão "Ir para a Bíblia" (link para `/biblia`).

### Resultado da rodada
- **Entradas**: contagem de acertos, contagem de perguntas contadas, número de fora da conta, estado da pontuação.
- **Conteúdo**: título "Fim da rodada"; "Você acertou X de N" em destaque (ou "Nenhuma pergunta entrou na contagem desta rodada."); nota de fora da conta com singular e plural; linha "Pontuação total: <score>"; botões "Jogar de novo" (principal) e "Voltar ao início".
- **Estados da pontuação**: carregando, demora, erro com "Tentar de novo" (só da linha), pronta.
- **Acessibilidade**: o título do resultado recebe o foco ao abrir; o número grande tem texto completo.

## Integração com a API

| Ação | Chamada | Resultado tratado |
|---|---|---|
| Abrir o quiz e "Jogar de novo" | `GET /questions` (com login) | ready com 1 a 3 perguntas, empty, `unavailable`, `unexpected`, `session-expired` |
| Responder | `POST /questions/answer` (com login) | acertou, errou, `already-answered`, `unavailable`, `unexpected`, `session-expired` |
| Resultado da rodada | `GET /users/me` (com login, só `score`) | ready, `unavailable`, `unexpected`, `session-expired` |

## Pontos de encaixe

- O registro de áreas da u1-conta troca o componente do Quiz pela área nova, sem mudar `path` nem `requiresLogin`; a rota continua exata (`/quiz`), sem subcaminhos.
- O botão "Ir para a Bíblia" e o link do menu usam as rotas já existentes.

## Acessibilidade e responsividade

- Layout de computador a partir de 1024 px, sem rolagem horizontal; cartão central, como T6 e T7.
- Contraste de pelo menos 4,5:1, inclusive nas caixas verde e vermelha e nas alternativas escolhidas, certa e errada.
- Foco visível em todos os elementos; o foco vai ao título da pergunta ao avançar e ao título "Fim da rodada" ao abrir o resultado.
- Em 1440 px ou mais, o conteúdo fica limitado a 1140 px e centralizado, como no tema da u1-conta.
