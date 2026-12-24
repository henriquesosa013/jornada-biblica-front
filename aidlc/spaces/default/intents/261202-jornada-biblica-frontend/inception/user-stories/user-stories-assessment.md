# Avaliação: histórias de usuário são necessárias?

## Decisão

Executar.

## Justificativa

`requirements` descreve funções usadas diretamente por pessoas (cadastro, leitura e quiz), com duas pessoas distintas (visitante e jogador) e regras com casos de erro que ficam mais claros como cenários testáveis.

## Fatores considerados

- Projeto novo, com interface para o usuário final.
- Complexidade padrão: três áreas e algumas regras de sessão e de quiz.
- Uma pessoa constrói (`team-practices`), então as histórias servem como lista de entrega e de teste, não como coordenação entre equipes.

## Onde as histórias mais ajudam

- A fatia inicial de criar conta e entrar.
- O quiz, onde há regras de resposta única, falha de envio e login expirado.
