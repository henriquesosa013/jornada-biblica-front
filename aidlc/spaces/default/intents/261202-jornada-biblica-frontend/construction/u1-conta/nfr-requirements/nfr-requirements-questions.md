# NFR Requirements (u1-conta) — Perguntas

Contexto: os requisitos não funcionais já têm alvos medidos em `requirements` (NFR1 a NFR8) e o desenho funcional fixou os fluxos. Falta escolher as ferramentas, que `team-practices` deixou em aberto. O computador tem Node.js 24 e npm 11, que bastam para qualquer uma das opções.

## Q1. [Técnico] Com qual ferramenta construir as telas?

Vale para todas as partes do projeto. As três opções usam o Vite, uma ferramenta que roda o site no seu computador (o localhost) e gera os arquivos para publicar.

- A. React com Vite. Recomendado: é a mais usada, com mais exemplos e material para quem está aprendendo
- B. Vue com Vite. Costuma ter curva de aprendizado mais suave, com menos material
- C. JavaScript puro com Vite, sem biblioteca de telas. Menos coisas para aprender, mas as telas e as rotas ficam mais trabalhosas de montar
- X. Other (please specify)

[Answer]: A

## Q2. [Técnico] Em qual linguagem escrever o código?

- A. JavaScript, a mesma da sua API. Recomendado: nada novo para aprender
- B. TypeScript: avisa de erros de tipo antes de rodar, mas acrescenta uma coisa nova para aprender
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
