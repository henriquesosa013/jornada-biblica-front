# NFR Design (u1-conta) — Perguntas

Contexto: o desenho dos requisitos não funcionais desta parte está pronto como rascunho, com um ponto que só você pode fechar. Quando perguntei antes quanto tempo se aceita esperar na primeira chamada à API publicada (que pode estar "dormindo"), a resposta ficou "ainda não definido". Os limites usados no rascunho vêm de uma suposição.

## Q1. [Qualidade] Os limites de espera por uma chamada à API ficam assim?

No rascunho: carregando em até 1 s, aviso de demora aos 5 s e erro com "Tentar de novo" aos 60 s. Os três valores ficam em um único lugar e podem mudar depois de medirmos a API publicada.

- A. Sim, manter 1 s, 5 s e 60 s
- B. Reduzir o limite do erro para 30 s, mantendo 1 s e 5 s
- C. Ainda não definido; manter os valores do rascunho e ajustar depois de medir
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
