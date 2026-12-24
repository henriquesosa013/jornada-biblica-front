# Especificação de Infraestrutura — u4-extras

Base: `performance-design`, `security-design`, `logical-components`, `functional-spec`, `contract-summary` (contratos 1 e 2), `components` (BibleArea e AccountArea) e a infraestrutura da u1-conta, reaproveitada sem alteração. Não houve pergunta a você.

O cartão do versículo e o Perfil são código do mesmo site estático: sem servidor, banco, cache, domínio nem serviço novo.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Os mesmos arquivos estáticos na Vercel | Sem código de servidor |
| Hospedagem e ambientes | Sem mudança: ramo `master`, um ambiente público, publicação automática | Decisão da equipe e da u1-conta |
| Rotas | `/perfil` é rota do navegador; a reescrita de `vercel.json` já a cobre | Nada a mudar |
| Cache | Sem mudança na hospedagem. No navegador, o ApiClient passa a pedir `no-store` nas chamadas com login | `security-design` |
| Política de conteúdo | Sem mudança: as duas chamadas vão à origem da API, já liberada em `connect-src` | NFR5.7 |
| CORS na API | `GET /bible/verseday` é leitura simples e só precisa de `Access-Control-Allow-Origin`; `GET /users/me` leva `Authorization` e usa a mesma liberação já pedida pelo quiz | Nenhuma origem, método ou cabeçalho novo |
| Infraestrutura como código | Sem arquivo novo | Nada a acrescentar |
| Dimensionamento | Uma chamada a mais por visita à página inicial | Dentro do plano gratuito |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel | cdn | Sem mudança | |
| API Jornada Bíblica (`/bible/verseday`, `/users/me`) | dependência externa | Servidor existente | HTTPS na publicação e CORS (pré-requisitos já registrados) |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Vercel, `vercel.json`, política de conteúdo, `VITE_API_URL` | u1-conta | u4-extras (só consome) | Sem alteração |

## Em aberto

- Permissão para publicar o texto bíblico, que vale também para o versículo do dia.
