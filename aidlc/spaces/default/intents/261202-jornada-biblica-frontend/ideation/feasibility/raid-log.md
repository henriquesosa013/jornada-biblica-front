# Registro RAID — Front-end da Jornada Bíblica

Base: `intent-statement` e respostas confirmadas em `feasibility-questions.md`. Itens marcados como hipótese não foram confirmados.

## Riscos

| ID | Risco | Impacto | Mitigação sugerida | Fonte |
|---|---|---|---|---|
| R1 | Pouca experiência com front-end pode atrasar a primeira versão | Médio | Manter a primeira versão no núcleo definido no `intent-statement` | Q3 |
| R2 | Hipótese: a API publicada pode demorar a responder na primeira chamada depois de parada, prejudicando a demonstração | Médio | Verificar nas etapas seguintes | README da API, hipótese |
| R3 | Hipótese: o navegador pode ser impedido de chamar a API por falta de configuração (CORS) | Baixo | Ajustar a API, que pode ser alterada livremente | Q2, hipótese |
| R4 | Orçamento de hospedagem não definido pode limitar a publicação | Baixo | Definir antes da publicação | Q5, Q4 |

## Suposições

| ID | Suposição | Status | Fonte |
|---|---|---|---|
| A1 | Publicação gratuita é suficiente para o projeto | Hipótese, não confirmada | Q4, Q5 |

## Problemas

| ID | Problema | Fonte |
|---|---|---|
| I1 | Se os administradores usam o front-end na primeira versão ainda não está definido | `intent-statement` |
| I2 | Orçamento de hospedagem não definido | Q5 |

## Dependências

| ID | Dependência | Fonte |
|---|---|---|
| D1 | API Jornada Bíblica funcionando, local e publicada | Q1 |
| D2 | Possibilidade de alterar a API quando o front-end exigir | Q2 |
