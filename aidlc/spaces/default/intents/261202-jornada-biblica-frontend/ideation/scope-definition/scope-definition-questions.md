# Scope Definition — Perguntas

Contexto: o `intent-statement` já define o núcleo da primeira versão (conta e login, leitura da Bíblia e quiz com ranking) e o que fica fora (administração e relatórios, recursos sociais, uploads e anúncios). A avaliação de viabilidade (`feasibility-assessment`) e o registro de restrições (`constraint-register`) indicam um autor sozinho, com algumas horas por dia e sem data externa. Estas perguntas fecham o que ainda está em aberto para priorizar o núcleo. Perguntas já respondidas antes não se repetem.

## Q1. [Produto] Os administradores entram na primeira versão?

Antes, a pergunta sobre administradores na primeira versão ficou como "Ainda não definido". Esta etapa precisa de uma decisão para fechar o escopo; se ainda não souber, escolha a última opção e isso fica registrado como ponto em aberto.

- A. Fora da primeira versão: ela é só para jogadores
- B. Entra o mínimo de administração (por exemplo, responder o FAC), e relatórios ficam para depois
- C. Na primeira versão os administradores continuam usando a API diretamente (por exemplo, pelo Swagger)
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q2. [Produto] O que do núcleo é indispensável na primeira versão? (select all that apply)

Indispensável (Must Have) é o que, se faltar, a primeira versão não cumpre o objetivo. Escreva as letras separadas por vírgula, por exemplo: `A, B`.

- A. Criar conta e entrar
- B. Ler a Bíblia (livros, capítulos e versículos)
- C. Jogar o quiz e ver a pontuação
- D. Ver o ranking dos jogadores
- X. Other (please specify)

[Answer]: A, B, C

## Q3. [Produto] O que é desejável, mas pode ficar para depois do núcleo?

- A. O versículo do dia
- B. Ver o próprio perfil
- C. Os dois
- D. Nenhum; nada além do que for indispensável
- X. Other (please specify)

[Answer]: C

## Q4. [Produto] Em que ordem prefere construir o núcleo?

- A. Primeiro o que reduz risco: conta, login e a conexão com a API, e depois o restante
- B. Primeiro o que entrega valor visível: a leitura da Bíblia, e depois o restante
- C. Seguir a ordem natural das dependências: conta e login, depois quiz, depois ranking
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q5. [Produto] Qual é a prioridade do ranking dos jogadores?

Follow-up: o ranking faz parte do núcleo da primeira versão (declaração de intenção), mas você não o marcou como indispensável (Q2) nem como desejável (Q3). Precisamos classificá-lo.

- A. Importante: entra na primeira versão se houver tempo (Should Have)
- B. Desejável: entra se sobrar tempo, sem compromisso (Could Have)
- C. Fica para depois da primeira versão (Won't Have desta vez)
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
