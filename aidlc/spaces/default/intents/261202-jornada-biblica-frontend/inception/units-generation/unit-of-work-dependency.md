# Dependências entre as Partes

Base: `components`, `decisions`, `requirements`, `stories` e `unit-of-work.md`.

```yaml
units:
  - name: u1-conta
    kind: ui
    depends_on: []
  - name: u2-biblia
    kind: ui
    depends_on: [u1-conta]
  - name: u3-quiz
    kind: ui
    depends_on: [u1-conta]
  - name: u4-extras
    kind: ui
    depends_on: [u1-conta]
```

## Grafo

- `u2-biblia` depende de `u1-conta`.
- `u3-quiz` depende de `u1-conta`.
- `u4-extras` depende de `u1-conta`.
- Não há ciclos.

## Pontos de integração

| Entre | O que é compartilhado |
|---|---|
| u1-conta e as demais | rotas e menu, ApiClient, SessionStore, bloco de estados, tema |
| Front-end e API existente | cadastro, login, perfil, leitura e versículo do dia |
| Front-end e API alterada | CORS (todas as partes) e rotas do quiz (u3-quiz) |

## Fatia que roda de ponta a ponta

`u1-conta` é a primeira na ordem do grafo e roda sozinha: abrir o site, criar conta e entrar contra a API. As telas provisórias de Bíblia e Quiz permitem testar o menu e a proteção por login sem depender das outras partes. O único pré-requisito externo é o CORS na API.

## Possibilidade de trabalho em paralelo

`u2-biblia`, `u3-quiz` e `u4-extras` não dependem umas das outras.
