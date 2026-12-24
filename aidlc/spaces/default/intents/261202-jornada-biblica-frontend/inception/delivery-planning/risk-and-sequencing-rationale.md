# Justificativa da Sequência e Riscos

Um **Bolt** é uma passagem de construção sobre uma parte do trabalho, que termina em algo que roda; um **walking skeleton** é a primeira fatia fina que roda de ponta a ponta. Base: `bolt-plan`, `unit-of-work-dependency`, `contract-summary` e `delivery-planning-questions.md`.

## Critério usado

Esqueleto primeiro, com o risco mais citado atacado nele. Depois, ordem escolhida por você.

1. **B1 é o esqueleto** (`team-practices`): prova a conversa do navegador com a API, local e publicada. É também a preocupação que você mais citou (Q2).
2. **B2 antes de B3** (Q1): a Bíblia não depende de mudanças na API e entrega valor visível. Isso também dá tempo para as mudanças do quiz na API ficarem prontas.
3. **B4 por último**: itens desejáveis (Could Have).

## Conferência com o grafo de dependências

B2, B3 e B4 dependem só de B1 e não dependem entre si, então qualquer ordem entre eles é permitida. A sequência escolhida não foge da ordem do grafo.

## Riscos

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| O navegador não conversa com a API por falta de CORS | Alta (confirmado pelo código da API) | Alto | A mudança do CORS é a primeira da tarefa da API e é pré-requisito de B1 |
| Pouca experiência com a ferramenta de front-end atrasa B1 | Média | Médio | B1 é pequeno e cobre só conta e entrada; o desenho já está feito |
| A API publicada demora a responder na primeira chamada | Média (hipótese) | Médio | Aviso de demora aos 5 s e erro com "Tentar de novo" aos 60 s |
| A publicação gratuita do site não está definida | Média | Médio | Serviço escolhido em Infrastructure Design, antes de B1 |
| Mudanças da API ficam esquecidas | Média | Alto | Lista explícita em `external-dependency-map`, com o Bolt que depende de cada uma |
| Texto da Bíblia com direitos autorais | Desconhecida | Alto | Confirmar a permissão antes de publicar o texto (B2) |
