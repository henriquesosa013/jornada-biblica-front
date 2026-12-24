# Avaliação de Viabilidade — Front-end da Jornada Bíblica

Base: `intent-statement` (declaração de intenção) desta iniciativa e as respostas confirmadas em `feasibility-questions.md`. Onde não há resposta, o texto diz "hipótese" ou "não definido".

## Resumo

A iniciativa é viável com risco baixo a moderado. O front-end consome uma API que já existe e que o próprio autor construiu, o autor pode alterá-la se for preciso, não há prazo externo nem exigência formal de privacidade. O principal risco é a pouca experiência do autor com interfaces web; o principal ponto em aberto é o orçamento de hospedagem.

## Viabilidade por área

| Área | Avaliação | Base |
|---|---|---|
| Integração com a API | Viável | O front-end funciona contra a API local durante o desenvolvimento e depois contra a publicada (Q1); o autor pode alterar a API livremente se o front-end precisar (Q2) |
| Conhecimento da pessoa que constrói | Risco moderado | Pouca experiência com front-end; o autor montou a API do back-end (Q3); o `intent-statement` define o núcleo como conta e login, leitura da Bíblia e quiz com ranking |
| Publicação | Viável | Onde for mais simples e gratuito (Q4) |
| Custo | Em aberto | Orçamento de hospedagem não definido (Q5); a preferência por publicação gratuita (Q4) sugere custo baixo, mas isso é hipótese |
| Tempo | Viável | Algumas horas por dia, de forma regular (Q6); não há data externa, conforme o `intent-statement` |
| Privacidade e conformidade | Baixo impacto | Projeto de estudo ou portfólio, sem usuários reais além do autor e de testadores, sem exigência formal (Q7) |

## Pontos de atenção

- **Hipótese:** a API publicada pode demorar a responder na primeira chamada depois de um período parado, o que afetaria a demonstração; isso não foi confirmado e deve ser verificado nas próximas etapas. O README da API informa que ela está publicada no Render.
- **Hipótese:** o navegador só consegue chamar a API se ela estiver configurada para isso (CORS); como o autor pode alterá-la (Q2), o risco é baixo, mas precisa ser verificado.
- Se os administradores usam o front-end na primeira versão continua não definido, conforme o `intent-statement`; isso pode mudar o tamanho do trabalho.

## Conclusão

Seguir para a definição de escopo. O trabalho cabe no ritmo informado (Q6) se a primeira versão ficar no núcleo definido no `intent-statement`.
