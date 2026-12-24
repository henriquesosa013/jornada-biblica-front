# Delivery Planning — Perguntas

Contexto: já está decidido que cada parte (`unit-of-work`) é construída sozinha, uma depois da outra, começando por `u1-conta`, a fatia fina que roda de ponta a ponta (um "walking skeleton"). Cada passagem de construção é chamada de Bolt: aqui, um Bolt por parte. Falta escolher a ordem das outras e o que atacar cedo.

## Q1. [Gestão] Depois de criar conta e entrar, em que ordem construir o resto?

- A. Bíblia, depois quiz, depois versículo do dia e perfil. A Bíblia não depende de mudanças na API
- B. Quiz, depois Bíblia, depois versículo do dia e perfil. O quiz é a parte com mais incerteza
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q2. [Gestão] O que mais preocupa você nesta construção?

- A. Fazer o front-end conversar com a API, local e publicada
- B. Aprender a ferramenta de front-end
- C. Publicar o site de graça
- D. Nada em especial
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
