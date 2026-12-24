# Especificação de Infraestrutura — u3-quiz

Base: `performance-design`, `security-design`, `logical-components`, `functional-spec`, `contract-summary` (contratos 1 e 3) e a infraestrutura da parte u1-conta (Vercel gratuita, site estático, uma variável de ambiente), que esta parte reaproveita sem alterar. Não houve pergunta a você: nada de infraestrutura ficou em aberto.

A área do quiz é o componente QuizArea do catálogo de componentes (`components`), código do mesmo site estático. Ela não precisa de servidor, banco, fila, cache, domínio nem serviço novo. Este documento registra o que a área pede ao que já existe.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Os mesmos arquivos estáticos do site, na Vercel; a área roda no navegador | Sem código de servidor (`logical-components`) |
| Hospedagem e ambientes | Sem mudança: Vercel gratuita, ramo `master`, um único ambiente público, publicação automática | Decisão da equipe e da u1-conta |
| Rotas | `/quiz` é uma rota do navegador, sem subcaminho; a reescrita já existente em `vercel.json` entrega `index.html` ao recarregar ou abrir o link | Nada a mudar |
| Cache | Sem mudança | `no-cache` já cobre a rota; os arquivos com hash ficam em cache longo |
| Política de conteúdo | Sem mudança: `connect-src` já libera a origem da API; a barra é o `<progress>` nativo, e não há recurso externo novo | NFR5.7 |
| CORS na API | As chamadas do quiz levam `Authorization` e, no envio, `Content-Type: application/json`, então o navegador faz a pré-verificação (`OPTIONS`). A API precisa responder a ela liberando a origem do site e a local, os métodos `GET` e `POST` e os cabeçalhos `Authorization` e `Content-Type`, sem exigir token no próprio `OPTIONS`. As respostas de erro (401 e os dois 400) também precisam trazer `Access-Control-Allow-Origin`; sem isso o navegador esconde o corpo, e o fim de sessão e o "já respondida" viram "indisponível" | Detalha o pré-requisito de CORS já registrado na u1-conta; sem isso o quiz não funciona no navegador |
| Infraestrutura como código | Sem arquivo novo | Nada a acrescentar |
| Dimensionamento | Nenhum: três chamadas pequenas por rodada | Dentro do plano gratuito |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel (hospedagem estática e CDN) | cdn | Sem mudança | A área não altera o uso de forma relevante |
| API Jornada Bíblica (`/questions`, `/questions/answer`, `/users/me`) | dependência externa | Servidor existente; rotas com login | Precisa de HTTPS na publicação, do CORS acima e das mudanças FR7.1 a FR7.3 (tarefa à parte) |
| Banco, cache, fila, busca, balanceador | n/a | nenhum | Não aplicável |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Vercel, `vercel.json`, política de conteúdo, `VITE_API_URL` | u1-conta | u3-quiz (só consome) | Esta parte não altera nada deles |

## Em aberto

- As mudanças da API (CORS com cabeçalhos, 401, `correctAnswer`, só perguntas não respondidas) são tarefa à parte no repositório da API.
