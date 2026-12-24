# Componentes Lógicos — u2-biblia

Base: `performance-design`, `security-design`, `functional-spec`, `components` (BibleArea), `tech-stack-decisions`. Esta parte é uma área do aplicativo que roda no navegador; não há servidor nem recurso de nuvem novo.

## Inventário

| Componente lógico | Onde roda | Onde os padrões de NFR se aplicam |
|---|---|---|
| Área Bíblia (colunas Livros, Capítulos e Texto, navegação de capítulo) | navegador, em `src/bible/` | NFR1.1 a NFR1.5, NFR3.1, NFR3.2, NFR4.1 a NFR4.3, NFR5.6 |
| `useApiList` (gancho de leitura de uma lista) | navegador, em `src/bible/` | NFR1.1 a NFR1.4 |
| `bibleApi.js` (três chamadas, validação do formato, ordenação, redução de capítulos repetidos) | navegador, em `src/bible/` | NFR1.5, NFR5.3, NFR5.6 |
| `lerLocalizacaoBiblia` (leitura do endereço, recebe o restante já decodificado do roteador) | navegador, em `src/bible/` | NFR5.9 |
| `bible.css` (regras de colunas, foco, contraste dos desativados) | construção do site | NFR3.1, NFR3.2, NFR4.1 |
| ApiClient, `EstadoDaChamada`, `AvisoNaTela`, tema | reaproveitados da u1-conta | NFR1.1 a NFR1.3, NFR5.3, NFR5.5, NFR5.7 |
| Registro de áreas e AppShell (campo `routePath`) | da u1-conta, com a mudança pequena descrita em `tech-stack-decisions.md` | rota única com curinga (sem remontar a área) |
| API Jornada Bíblica (rotas `/bible/*`) | servidor existente, fora desta parte | respostas, CORS (já exigido pela u1-conta) |

## Domínios de falha e raio de impacto

| Falha | Alcance | Resposta |
|---|---|---|
| `GET /bible/books` falha ou demora | só a coluna Livros; as outras ficam como estão, e um capítulo aberto por endereço continua carregando | Aviso de demora e erro com "Tentar de novo" na coluna |
| `GET /bible/chapters` falha | só a coluna Capítulos; o texto do capítulo aberto continua visível, e "anterior" e "próximo" ficam desativados enquanto a lista não estiver pronta | Erro com "Tentar de novo" na coluna |
| `GET /bible/verses` falha | só a área dos versículos; o cabeçalho e os botões ficam | Erro com "Tentar de novo" que repete só a chamada de versículos |
| Resposta de uma escolha antiga chega depois da nova | nenhuma, é descartada | Contador de chamadas de cada coluna (NFR1.4) |
| Resposta fora do formato esperado | só a coluna da chamada | Tratada como erro comum, sem texto pela metade |
| Erro inesperado de código na área | só a área da Bíblia | A proteção contra erro de tela que o AppShell já monta por área mostra "Algo deu errado nesta área." com link para a página inicial; o menu continua |
| Endereço inválido | nenhum | Tela inicial da Bíblia, sem chamada indevida (NFR5.9) |

## Recursos compartilhados

- ApiClient, `EstadoDaChamada`, `AvisoNaTela`, tema e o armazenamento local pertencem à u1-conta; esta parte só os usa e não grava nada no armazenamento.
- O registro de áreas é compartilhado: a mudança de `routePath` é compatível com as outras áreas.
- Os arquivos `useApiList` e `lerLocalizacaoBiblia` ficam dentro de `src/bible/` e não são promovidos à base compartilhada agora. A parte u3-quiz tem necessidade parecida (carregar com avisos de demora) e poderá extrair o gancho para `src/shared/` quando for desenhada, sem mudar esta área.
