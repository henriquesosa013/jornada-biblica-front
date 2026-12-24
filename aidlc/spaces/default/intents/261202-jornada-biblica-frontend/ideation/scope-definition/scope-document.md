# Documento de Escopo — Front-end da Jornada Bíblica

Base: `intent-statement` (declaração de intenção), `feasibility-assessment` (avaliação de viabilidade), `constraint-register` (registro de restrições) e as respostas confirmadas em `scope-definition-questions.md`. Hipóteses estão marcadas como tal.

## Objetivo

Entregar uma primeira versão do front-end da API Jornada Bíblica que funcione de ponta a ponta contra a API publicada, para demonstração ou portfólio, conforme o `intent-statement`.

## Dentro do escopo da primeira versão

| Capacidade | Prioridade | Fonte |
|---|---|---|
| Criar conta e entrar | Must Have (indispensável) | Q2 |
| Ler a Bíblia (livros, capítulos e versículos) | Must Have (indispensável) | Q2 |
| Jogar o quiz e ver a pontuação | Must Have (indispensável) | Q2 |
| Versículo do dia | Could Have (desejável, depois do núcleo) | Q3 |
| Ver o próprio perfil | Could Have (desejável, depois do núcleo) | Q3 |

O público da primeira versão é só de jogadores finais (Q1).

## Fora do escopo da primeira versão

| Item | Motivo | Fonte |
|---|---|---|
| Ranking dos jogadores | Fica para depois da primeira versão (Won't Have desta vez); antes estava no núcleo do `intent-statement` | Q5 |
| Administração e relatórios | Fora da primeira versão; administradores não são usuários dela | `intent-statement`, Q1 |
| Recursos sociais (feed, conexões entre usuários e batalhas) | Fora da primeira versão | `intent-statement` |
| Uploads de fotos e arquivos e anúncios | Fora da primeira versão | `intent-statement` |

## Mudanças em relação à declaração de intenção

- O ranking saiu do núcleo da primeira versão (Q5).
- Administradores deixaram de ser "indefinidos" e ficam fora da primeira versão (Q1). O `intent-statement` continua válido para o objetivo e o sucesso; o escopo deste documento é o que vale para planejar.

## Sequência preferida

Primeiro o que reduz risco: conta, login e a conexão com a API; depois o restante do núcleo (Q4). A ordem exata dos itens restantes não foi definida.

## Mapa de fluxo de valor

Jogador chega ao front-end, cria conta e entra, depois lê a Bíblia ou joga o quiz e vê a pontuação (Q2). O versículo do dia e o perfil são acréscimos depois do núcleo (Q3).

## Dependências e restrições relevantes

- Hipótese: o quiz exige que a pessoa esteja logada, segundo o README da API; isso torna conta e login a base do restante, e combina com a sequência preferida (Q4).
- Uma única pessoa constrói, com algumas horas por dia e sem data externa (`constraint-register`, `feasibility-assessment`).
- Pouca experiência com front-end é o principal risco (`feasibility-assessment`); o escopo menor ajuda a mitigá-lo.

## Pontos em aberto

- Ordem exata dos itens do núcleo depois de conta, login e conexão com a API.
- Orçamento de hospedagem continua não definido (`constraint-register`).
