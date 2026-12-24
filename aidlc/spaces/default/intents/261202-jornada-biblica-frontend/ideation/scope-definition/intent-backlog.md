# Backlog da Intenção — Front-end da Jornada Bíblica

Backlog priorizado (proto-unidades), por MoSCoW, com base em `intent-statement`, `feasibility-assessment`, `constraint-register` e nas respostas de `scope-definition-questions.md`.

| ID | Item | Prioridade (MoSCoW) | Ordem sugerida | Fonte |
|---|---|---|---|---|
| BL-1 | Criar conta, entrar e conectar o front-end à API (local no desenvolvimento, publicada depois) | Must Have | 1 (reduz risco primeiro) | Q2, Q4, `feasibility-questions` Q1 |
| BL-2 | Ler a Bíblia (livros, capítulos e versículos) | Must Have | Depois de BL-1; ordem entre BL-2 e BL-3 não definida | Q2, Q4 |
| BL-3 | Jogar o quiz e ver a pontuação | Must Have | Depois de BL-1; ordem entre BL-2 e BL-3 não definida | Q2, Q4 |
| BL-4 | Versículo do dia | Could Have | Depois do núcleo | Q3 |
| BL-5 | Ver o próprio perfil | Could Have | Depois do núcleo | Q3 |
| BL-6 | Ranking dos jogadores | Won't Have (desta vez) | Fora da primeira versão | Q5 |
| BL-7 | Administração e relatórios | Won't Have (desta vez) | Fora da primeira versão | Q1, `intent-statement` |
| BL-8 | Recursos sociais (feed, conexões, batalhas) | Won't Have (desta vez) | Fora da primeira versão | `intent-statement` |
| BL-9 | Uploads de fotos e arquivos e anúncios | Won't Have (desta vez) | Fora da primeira versão | `intent-statement` |

## Dependências entre itens

- Hipótese (README da API): o quiz exige login, então BL-3 depende de BL-1.
- BL-2 não tem dependência declarada; se a leitura também exige login é desconhecido e deve ser verificado nas próximas etapas.

## Regra de leitura

Os três itens Must Have formam a primeira versão mínima. Os Could Have entram só depois dos Must Have e se houver tempo. Os Won't Have ficam registrados para versões futuras.
