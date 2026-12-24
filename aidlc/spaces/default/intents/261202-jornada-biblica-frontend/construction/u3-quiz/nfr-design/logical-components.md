# Componentes Lógicos — u3-quiz

Base: `performance-design`, `security-design`, `functional-spec`, `tech-stack-decisions`. Esta parte é uma área do aplicativo que roda no navegador; não há servidor nem recurso de nuvem novo.

## Inventário

| Componente lógico | Onde roda | Onde os padrões de NFR se aplicam |
|---|---|---|
| `QuizArea.jsx` (composição das fases, chamadas, trava de envio, foco) | navegador, em `src/quiz/` | NFR1.1 a NFR1.4, NFR4.2, NFR5.4, NFR5.10 |
| `rodada.js` (redutor puro da rodada) | navegador, em `src/quiz/` | NFR1.4, NFR5.9 |
| `quizApi.js` (três chamadas e validação) | navegador, em `src/quiz/` | NFR5.3, NFR5.6, NFR5.9, NFR6.1 |
| `PerguntaAtual.jsx` (título, progresso, alternativas, botão) | navegador, em `src/quiz/` | NFR3.1, NFR4.1 a NFR4.3 |
| `CaixaDeResultado.jsx` | navegador, em `src/quiz/` | NFR4.1 a NFR4.3 |
| `ResultadoDaRodada.jsx` (acertos e linha da pontuação) | navegador, em `src/quiz/` | NFR1.1 a NFR1.3, NFR4.2 |
| `quiz.css` | construção do site | NFR3.1, NFR3.2, NFR4.1 |
| ApiClient, `EstadoDaChamada`, `AvisoNaTela`, tema | reaproveitados da u1-conta | NFR1, NFR5.3 a NFR5.5 |
| Registro de áreas | da u1-conta, só troca o componente do quiz | rota protegida |
| API Jornada Bíblica (`/questions`, `/questions/answer`, `/users/me`) | servidor existente, fora desta parte | respostas, CORS, token |

Os nomes de arquivo são a proposta; o plano de código pode juntar componentes pequenos sem mudar as responsabilidades.

## Domínios de falha e raio de impacto

| Falha | Alcance | Resposta |
|---|---|---|
| `GET /questions` falha ou demora | a rodada | aviso de demora e erro com "Tentar de novo"; menu continua |
| `POST /questions/answer` falha | a pergunta atual | escolha mantida e "Tentar de novo"; as respostas anteriores já estão gravadas |
| `GET /users/me` falha | só a linha da pontuação | o acerto continua visível |
| Token recusado | a sessão inteira | a base leva a Entrar e, depois, a uma rodada nova |
| Erro inesperado de código na renderização da área | só a área do quiz | a proteção por área do AppShell mostra a mensagem com link para o início |
| Erro inesperado num manipulador ou retorno de chamada (que essa proteção não pega) | a chamada em andamento | a área trata como `unexpected` e desliga a trava de envio num `finally` |

## Recursos compartilhados

- ApiClient, componentes de estado e tema são da u1-conta; esta parte só os usa.
- O registro de áreas e os testes da base mudam conforme `tech-stack-decisions.md`.
- `src/test/server.js` ganha as respostas padrão das três rotas, sem tocar nas da Bíblia.
