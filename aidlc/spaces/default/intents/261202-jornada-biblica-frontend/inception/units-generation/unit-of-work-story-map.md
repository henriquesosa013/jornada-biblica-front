# Mapa de Histórias por Parte

Base: `stories`, `requirements`, `components`, `decisions`, `mockups` e `interaction-spec`.

| História | Unit ID | Directory |
|---|---|---|
| US1.1 | U1 | u1-conta |
| US1.2 | U1 | u1-conta |
| US1.3 | U1 | u1-conta |
| US1.4 | U1 | u1-conta |
| US2.1 | U2 | u2-biblia |
| US2.2 | U2 | u2-biblia |
| US3.1 | U3 | u3-quiz |
| US3.2 | U3 | u3-quiz |
| US3.3 | U3 | u3-quiz |
| US3.4 | U3 | u3-quiz |
| US4.1 | U4 | u4-extras |
| US5.1 | U4 | u4-extras |

## Critérios que atravessam partes

- AC1.2.4 (abrir o quiz depois de sair pede login): verificado em U1 com a tela provisória do Quiz.
- AC1.3.3 (rodada nova depois de login expirado): U1 faz a volta à tela; o início da rodada nova é verificado em U3.
- AC1.4.2 (página inicial logada): U1.
- AC3.3.1 e AC3.3.2 dependem da mudança FR7.3 na API; U3 verifica o que a tela faz com a lista recebida.

## Telas das maquetes

| Tela | Parte |
|---|---|
| Moldura e menu, T1, T2, T3, estados comuns | U1 |
| T5 | U2 |
| T6, T7 | U3 |
| Cartão do versículo em T1, T9 | U4 |

## Ordem dentro de cada parte

- U1: base do projeto, ApiClient e SessionStore, bloco de estados, menu e página inicial, cadastro, login e saída, login expirado.
- U2: livros, capítulos, versículos, anterior e próximo.
- U3: rodada, resposta e resultado imediato, resultado da rodada, falhas.
- U4: versículo do dia, perfil.

## Cobertura

As 12 histórias estão atribuídas e as 4 partes têm histórias.
