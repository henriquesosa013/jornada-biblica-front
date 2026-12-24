# Decisões de Tecnologia — u3-quiz

Base: `tech-stack-decisions.md` das partes u1-conta (valem para todo o projeto) e u2-biblia, `requirements` (NFR6 a NFR8), `functional-spec` de u3-quiz e `contract-summary` (contratos 1, 3 e 4). Esta parte não escolhe tecnologia nova: reaproveita a base já construída.

## Escolhas

| Tema | Decisão | Origem |
|---|---|---|
| Telas | React com Vite, JavaScript | decisão do projeto (u1-conta) |
| Rotas | React Router, com a rota exata `/quiz` já existente e protegida por login; o resultado não tem rota própria | `functional-spec` (Telas e transições) |
| Componentes visuais | Bootstrap e React Bootstrap, tema azul da u1-conta; `EstadoDaChamada` e `AvisoNaTela` reaproveitados sem mudança para carregar, demora, erro e avisos | u1-conta |
| Caixa de resultado | Componente próprio da área do quiz (`role="status"`, `tabIndex={-1}`, ícone e texto); o `AvisoNaTela` não serve aqui porque o erro dele é `alert` e ele não repassa foco | NFR4.2, NFR4.3 |
| Estados desativado e travado | Folha própria `src/quiz/quiz.css`: botão desativado ou em envio com cor sólida, sem a opacidade do Bootstrap; alternativas travadas com `aria-disabled` | NFR4.1 |
| Alternativas | Grupo de opções nativo (`fieldset`, `legend` e botões de rádio), em blocos clicáveis | NFR4.2, NFR4.3 |
| Barra de progresso | Elemento nativo `<progress>` com `value` e `max`, no lugar da barra do React Bootstrap | semântica de barra de progresso pronta (NFR4.3) |
| Chamadas à API | O ApiClient existente, método `request`, com `auth: true`; nenhuma mudança no ApiClient | u1-conta; contratos 1 e 3 |
| Estado da tela | Uma máquina de estados da rodada com `useReducer`; o redutor é uma função pura, testável sem tela; sem biblioteca de estado nem de dados | `functional-spec` (Máquina de estados da tela) |
| Testes | Vitest, Testing Library e MSW, como na u1-conta | NFR7 |
| Dependências novas | Nenhuma | NFR5.8 |

## Requisitos detalhados

| ID | Requisito | Como verificar |
|---|---|---|
| NFR6.1 | A área do quiz não lê configuração por conta própria: usa o ApiClient já criado com o endereço de `VITE_API_URL` | Teste que renderiza a área com um ApiClient de teste, e uma busca no código da área (`src/quiz/`) que não acha `http://`, `https://` nem `localhost` fora de arquivos de teste |
| NFR7.1 | Cada fluxo da parte tem teste automático com a API simulada (Q1 a Q6 do `functional-spec`) | Relatório de testes |
| NFR7.2 | Cobertura de linhas de pelo menos 80%, medida no conjunto de testes do projeto inteiro | Relatório de cobertura com piso já configurado na u1-conta; o piso não é alterado |
| NFR7.3 | A verificação de estilo vale para os arquivos novos e bloqueia a integração se falhar | `npm run verify` passa |
| NFR8.1 | A área nova herda a publicação automática da u1-conta (a cada integração em `master`, um único ambiente, gratuito), sem mudar a hospedagem nem a configuração da publicação (a regra de reescrita para `index.html` já cobre `/quiz`) | Verificação pós-publicação: recarregar `/quiz` abre a tela |

## Mudanças em arquivos da u1-conta

| Arquivo | Mudança | Motivo |
|---|---|---|
| `src/app/areas.js` | Trocar o componente da área do quiz pela área nova | Escopo da parte u3-quiz; rota e item de menu não mudam |
| `src/quiz/QuizProvisorio.jsx` | Removido, substituído pela área nova | A tela provisória deixa de existir |
| `src/app/AppShell.test.jsx` e `src/app/flows.integration.test.jsx` | Ajustar o que depende da tela provisória (por exemplo, o texto "Em construção"); o marcador `tela-quiz` continua na tela nova | Os testes da base precisam continuar passando |
| `src/test/server.js` | Acrescentar respostas simuladas padrão para `/questions`, `/questions/answer` e `/users/me` | Os testes da base que abrem `/quiz` passam a fazer chamadas |

## Alternativas consideradas

| Decisão | Alternativas rejeitadas | Motivo |
|---|---|---|
| `useReducer` para a rodada | Vários `useState` soltos; biblioteca de máquina de estados | Os `useState` soltos permitem combinações impossíveis (por exemplo, enviando sem escolha); a biblioteca seria dependência nova para uma máquina pequena |
| `<progress>` nativo | Barra de progresso do React Bootstrap | O elemento nativo já tem a semântica certa e não precisa de marcação própria |

## Pontos em aberto

- Nenhum específico desta parte. As mudanças da API (FR7.1 a FR7.3) continuam sendo tarefa à parte.
