# Especificação de Infraestrutura — u2-biblia

Base: `performance-design`, `security-design`, `logical-components`, `functional-spec`, `contract-summary` (contrato 2) e a infraestrutura da parte u1-conta (Vercel gratuita, site estático, uma variável de ambiente), que esta parte reaproveita sem alterar. Não houve pergunta a você: nada de infraestrutura ficou em aberto.

A área da Bíblia é o componente BibleArea do catálogo de componentes (`components`), código do mesmo site estático. Ela não precisa de servidor, banco, fila, cache, domínio nem serviço novo. Este documento registra o que a área pede ao que já existe e confirma que cada pedido já é atendido.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Os mesmos arquivos estáticos do site, na Vercel; a área roda no navegador | Sem código de servidor (`logical-components`) |
| Hospedagem e ambientes | Sem mudança: Vercel gratuita, ramo `master`, um único ambiente público, publicação automática a cada integração | Decisão da equipe e da u1-conta; esta parte não cria ambiente |
| Rotas com subcaminhos | `/biblia/<livro>/<capítulo>` é uma rota do navegador, não um arquivo. Dentro do site, o roteador só reconhece esses subcaminhos se a rota da Bíblia aceitar um curinga (`/biblia/*`): hoje o registro de áreas tem um só `path` por área, e o caminho desconhecido cai no redirecionamento para a página inicial. Por isso a parte altera `areas.js` e o `AppShell` (campo `routePath`, descrito em `functional-spec` e `tech-stack-decisions`); sem essa mudança a reescrita da Vercel entregaria a página, mas o roteador a mandaria para a página inicial. A regra de reescrita já existente em `vercel.json` (qualquer caminho que não seja arquivo vai para `index.html`) cobre os subcaminhos, então recarregar ou abrir o link direto funciona sem mudança. Nomes de livro com espaços e acentos chegam codificados no endereço e não interferem na regra | Requisito do desenho funcional (B5): recarregar, voltar e compartilhar o link |
| Cache | Sem mudança: `Cache-Control: no-cache` em todo caminho fora de `/assets/` já cobre as rotas da Bíblia, e os arquivos gerados com nome de hash ficam em cache longo | Cada publicação nova é vista na visita seguinte |
| Cabeçalhos de segurança e política de conteúdo | Sem mudança: `connect-src 'self' <origem da API>` já permite as três chamadas (`/bible/books`, `/bible/chapters`, `/bible/verses` são da mesma origem da API); a marca "✓" é texto, o estilo vem do pacote e não precisa de `unsafe-inline` | NFR5.7 |
| CORS na API | As três chamadas são leituras simples (`GET` sem cabeçalho de autorização nem corpo), que não geram pedido de pré-verificação, mas o navegador ainda exige o cabeçalho de liberação de origem na resposta. É o mesmo pré-requisito da u1-conta (liberar `https://<projeto>.vercel.app` e `http://localhost:5173`); esta parte não acrescenta origem nem método | NFR5.3: sem token, então nenhum cabeçalho extra a liberar |
| Infraestrutura como código | Sem arquivo novo: `vercel.json` e o plugin da política de conteúdo da u1-conta continuam como estão | Nada a acrescentar |
| Dimensionamento | Nenhum. O custo extra é de tráfego: uma lista de livros e um capítulo por leitura, poucos kilobytes; o capítulo maior (Salmos 119) tem cerca de 176 versículos | Dentro do limite de tráfego do plano gratuito para uma demonstração |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel (hospedagem estática e CDN) | cdn | Sem mudança | A área não muda limites de uso de forma relevante |
| API Jornada Bíblica (`/bible/*`) | dependência externa | Servidor existente; rotas abertas, sem login | Precisa responder em `https` na publicação e liberar a origem do site (pré-requisitos da u1-conta). O desempenho da API não é desta parte |
| Banco, cache, fila, busca, balanceador | n/a | nenhum | Não aplicável |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Vercel, `vercel.json`, política de conteúdo, `VITE_API_URL` | u1-conta | u2-biblia (esta parte só consome) | Esta parte não altera nada deles; se uma parte futura chamar outra origem (por exemplo a API do texto bíblico para o versículo do dia), ela deve ajustar a política de conteúdo explicitamente |

## Em aberto

- Permissão para publicar o texto bíblico (arquivo `nvi.json` da API): decisão do projeto, antes de publicar o site com o texto real; não muda esta infraestrutura.
- A ordem tradicional dos livros só é confirmada com a API local (desenho funcional, Q2).
