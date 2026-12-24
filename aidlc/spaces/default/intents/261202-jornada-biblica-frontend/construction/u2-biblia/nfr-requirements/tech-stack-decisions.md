# Decisões de Tecnologia — u2-biblia

Base: `tech-stack-decisions.md` da parte u1-conta (valem para todo o projeto), `requirements` (NFR6 a NFR8) e `functional-spec` de u2-biblia. Esta parte não escolhe tecnologia nova: reaproveita a base já construída e aprovada.

## Escolhas

| Tema | Decisão | Origem |
|---|---|---|
| Telas | React com Vite, JavaScript, como na u1-conta | decisão do projeto (u1-conta) |
| Rotas | React Router, com uma rota única com curinga para a área da Bíblia (`/biblia/*`); livro e capítulo lidos do restante do caminho | `functional-spec` (Q1) |
| Componentes visuais | Bootstrap e React Bootstrap, tema azul da u1-conta; `EstadoDaChamada` e `AvisoNaTela` reaproveitados | u1-conta |
| Chamadas à API | O ApiClient existente, método de chamada genérico (`request`), sem `auth` | u1-conta; nenhuma mudança no ApiClient |
| Estado da tela | Estado do próprio componente (`useState`/`useEffect` ou equivalente do React) e o endereço como fonte da escolha; sem biblioteca de estado nem de cache de dados | simplicidade; não há requisito que peça mais |
| Listas longas | Sem virtualização nem paginação: um capítulo inteiro é renderizado (NFR1.5) | o maior capítulo tem 176 versículos |
| Testes | Vitest, Testing Library e MSW, como na u1-conta | NFR7 |
| Dependências novas | Nenhuma | NFR5.8 |

## Requisitos detalhados

| ID | Requisito | Como verificar |
|---|---|---|
| NFR6.1 | A área da Bíblia não lê configuração por conta própria: usa o ApiClient já criado com o endereço de `VITE_API_URL` | Teste que renderiza a área com um ApiClient de teste, e uma busca no código da área (`src/bible/`) que não acha `http://`, `https://` nem `localhost` fora de arquivos de teste |
| NFR7.1 | Cada fluxo da parte tem teste automático com a API simulada (B1 a B6 do `functional-spec`) | Relatório de testes |
| NFR7.2 | Cobertura de linhas de pelo menos 80%, medida no conjunto de testes do projeto inteiro | Relatório de cobertura com piso já configurado na u1-conta; o piso não é alterado |
| NFR7.3 | A verificação de estilo vale para os arquivos novos e bloqueia a integração se falhar | `npm run verify` passa |
| NFR8.1 | A área nova herda a publicação automática da u1-conta (a cada integração em `master`, um único ambiente, gratuito): é publicada junto com o resto do site, sem mudar a hospedagem nem a configuração da publicação (a regra de reescrita de rotas para `index.html` já cobre `/biblia/...`) | Verificação pós-publicação: recarregar `/biblia/<livro>/<capítulo>` abre a tela |

## Mudanças em arquivos da u1-conta

| Arquivo | Mudança | Motivo |
|---|---|---|
| `src/app/areas.js` | Acrescentar o campo opcional `routePath` ao registro de áreas e trocar o componente da Bíblia | Permite a rota com curinga sem mudar o link do menu (`functional-spec`, ponto de encaixe) |
| `src/app/AppShell.jsx` | Usar `routePath` como rota quando existir, senão `path` | Mesma razão |
| `src/bible/BibliaProvisoria.jsx` | Substituída pela área nova | Escopo da parte u2-biblia |
| `src/app/AppShell.test.jsx` | Ajustar os testes que abrem `/biblia` e conferem o título da tela provisória; acrescentar um teste de que uma rota com `routePath` e curinga (`/biblia/<livro>/<capítulo>`) abre a mesma área e mantém o item de menu marcado como página atual | A tela provisória deixa de existir; o curinga é comportamento novo do registro |

## Alternativas consideradas

| Decisão | Alternativas rejeitadas | Motivo |
|---|---|---|
| Escolha no endereço, sem biblioteca de dados | Biblioteca de busca e cache de dados (por exemplo, uma biblioteca de consultas) | Seriam dependência nova e peso para três chamadas simples; o estado do componente e um contador para descartar respostas atrasadas bastam |
| Capítulo inteiro renderizado | Virtualização da lista de versículos | Não há capítulo grande o bastante para justificar; mais código e mais pontos de falha de acessibilidade |

## Pontos em aberto

- Nenhum específico desta parte. Hospedagem e publicação já estão decididas em Infrastructure Design da u1-conta (Vercel).
