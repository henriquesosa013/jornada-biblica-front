# Perguntas de Functional Design — u3-quiz

Esta parte constrói o quiz: uma rodada de até 3 perguntas (T6), o resultado imediato de cada resposta, o resultado da rodada (T7) e o tratamento de falhas. Quase tudo está decidido nos mockups e nos critérios de aceite (AC3.1.1 a AC3.4.2). Duas coisas estão marcadas como suposição nos documentos aprovados e, pelas regras do processo, precisam da sua confirmação aqui antes de virarem regra.

## Q1. [Produto] Quando "Tentar de novo" encontra a pergunta já respondida, ela conta na rodada?

Contexto: você escolhe uma alternativa e clica em "Responder", mas a conexão cai. O servidor pode ter gravado a resposta antes de a conexão cair. Ao tentar de novo, a API responde "você já respondeu essa pergunta" e não diz se a resposta estava certa. A tela não tem como saber se você acertou.

- A. Fica fora da conta: a tela avisa "Essa pergunta já tinha sido respondida.", segue para a próxima e a pergunta não entra no "X de N" do resultado. Se isso acontecer, o resultado mostra a nota "1 pergunta não entrou na contagem.". É a suposição já escrita nos critérios (AC3.4.2).
- B. Conta como errada: o "X de N" não muda para cima, mas N continua incluindo a pergunta. Pode puni-lo por uma falha de conexão.
- X. Other (please specify)

[Answer]: A. Fica fora da conta, com a nota "1 pergunta não entrou na contagem." no resultado.

## Q2. [Produto] O que aparece no resultado quando nenhuma pergunta da rodada entrou na contagem?

Contexto: isso só acontece se todas as perguntas da rodada caírem no caso da pergunta anterior (por exemplo, a conexão falhou em todas). Nos mockups o texto está marcado como suposição.

- A. "Nenhuma pergunta entrou na contagem desta rodada." no lugar de "Você acertou X de N", mantendo a pontuação total e os botões "Jogar de novo" e "Voltar ao início".
- B. "Você acertou 0 de 0" no lugar do texto acima. Mais curto, mas dá a impressão de que a rodada estava vazia.
- X. Other (please specify)

[Answer]: A. "Nenhuma pergunta entrou na contagem desta rodada." no lugar de "Você acertou X de N".
