# Mapeamento do Design — Front-end da Jornada Bíblica

Base: `mockups.md`, `requirements`, `stories`, `team-practices` e `refined-mockups-questions.md`.

## Biblioteca

Bootstrap, como biblioteca pronta de componentes (Q1). Alternativas consideradas: estilos próprios (mais controle, mais código para quem está aprendendo) e classes utilitárias (flexível, exige aprender o vocabulário).

## Componentes usados

| Elemento da tela | Componente do Bootstrap |
|---|---|
| Barra superior | navbar |
| Cartões (cadastro, login, quiz) | card |
| Campos e erros | form-control, form-label, invalid-feedback |
| Botões | btn-primary, btn-outline-primary |
| Avisos | alert |
| Carregando | spinner-border |
| Lista de livros | list-group |
| Capítulos | grade de btn-outline-primary |
| Alternativas | form-check estilizado como bloco |
| Progresso da rodada | progress |
| Colunas da Bíblia | row e col |

## Cores e tipografia

| Uso | Cor | Contraste sobre branco |
|---|---|---|
| Principal (barra, botões, links) | `#0A58CA` | acima de 4,5:1 |
| Texto | `#212529` | acima de 4,5:1 |
| Texto secundário | `#5C636A` | acima de 4,5:1 |
| Sucesso | `#146C43` | acima de 4,5:1 |
| Erro | `#B02A37` | acima de 4,5:1 |
| Fundo da página | `#F8F9FA` | não se aplica |

Fonte padrão do sistema; texto base de 16 px; versículos em 18 px.

## Espaçamento

Escala do próprio Bootstrap, sem valores avulsos.
