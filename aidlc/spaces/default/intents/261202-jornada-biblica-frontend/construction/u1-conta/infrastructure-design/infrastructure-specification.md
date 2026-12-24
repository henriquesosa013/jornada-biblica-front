# Especificação de Infraestrutura — u1-conta

Base: `performance-design`, `security-design`, `logical-components`, `components`, `functional-spec`, `contract-summary`, `infrastructure-design-questions.md` (Q1: Vercel; Q2: a própria hospedagem constrói) e `team.md` (seção Deployment).

Esta parte é um site estático: o Vite gera arquivos (HTML, CSS, JavaScript) que o navegador baixa e executa. Não há servidor, banco de dados, cache, fila nem rede privada a provisionar. A infraestrutura se resume a um serviço de hospedagem de arquivos, um endereço HTTPS e uma variável de ambiente. Os padrões de serviços de nuvem do guia (VPC, balanceador, multi-AZ) não se aplicam, e o registro abaixo diz por quê.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Arquivos estáticos servidos pela Vercel; toda a lógica roda no navegador | O site só chama a API existente; não há código de servidor (`logical-components`). Restrição de custo zero (C-T3, C-O3) |
| Serviço de hospedagem | Vercel, plano gratuito Hobby | Escolha da pessoa (Q1). Aceita cabeçalhos e redirecionamento em arquivo do projeto, HTTPS automático e publicação a partir do Git. O plano Hobby é de uso pessoal e não comercial, o que cobre um projeto de portfólio; uso comercial exigiria outro plano |
| Rede e entrada | Endereço público `https://<projeto>.vercel.app` com certificado e HTTPS gerenciados pela Vercel; sem rede privada | NFR5.5: a página precisa de HTTPS para chamar a API em HTTPS. Sem domínio próprio, para não ter custo |
| Saída para a API | O navegador chama o endereço de `VITE_API_URL` diretamente; a hospedagem não faz proxy | A API é um servidor existente, fora desta parte. A hospedagem não intermedia as chamadas (NFR5.3 e NFR5.5 tratam a origem no ApiClient) |
| Armazenamento | Nenhum no servidor. No navegador, o armazenamento local guarda uma só chave, o token, com recuo para a memória (NFR5.2) | O site não guarda dados de ninguém |
| Ambientes | Dois: desenvolvimento (Vite local na máquina, API local, modo local aceita `http://localhost`) e produção (único ambiente público de demonstração, API publicada). Sem staging | Decisão da equipe em `team.md`: um único ambiente público, sem staging separado |
| Ramo de produção | `master` (ramo de integração da equipe). A Vercel só constrói esse ramo: o passo "Ignored Build Step" do projeto roda `test "$VERCEL_GIT_COMMIT_REF" != "master"`, que sai com 0 (pular) em qualquer outro ramo | Evita endereços de pré-visualização de outros ramos, que mudariam a origem a liberar no CORS e criariam um segundo ambiente que a equipe não quer |
| Infraestrutura como código | `vercel.json` na raiz do repositório (cabeçalhos e redirecionamento de rotas) e o script do Vite que injeta a política de conteúdo; o restante é configuração do projeto na Vercel, listada abaixo | Tudo o que o arquivo pode declarar fica versionado. As configurações do painel são poucas e estão enumeradas, para que um novo projeto Vercel seja reproduzível |
| Dimensionamento | Nenhum. Arquivos servidos por CDN da Vercel; sem instância para dimensionar | Não há requisito de capacidade. O limite do plano gratuito (tráfego mensal) é o único teto, e não é crítico para uma demonstração |
| Configuração do projeto na Vercel | Framework Vite; instalação `npm ci`; construção `npm run build:publish`; saída `dist`; ramo de produção `master`; variável `VITE_API_URL` (apenas produção); versão do Node fixada em `engines` do `package.json` | `npm ci` garante a instalação do arquivo de travamento (NFR5.8); `build:publish` falha se o endereço não for `https` (NFR5.5) |
| Cabeçalhos HTTP (`vercel.json`) | `X-Content-Type-Options: nosniff`; `Referrer-Policy: no-referrer`; `X-Frame-Options: DENY` e `Content-Security-Policy: frame-ancestors 'none'`; `Permissions-Policy` desligando câmera, microfone e geolocalização; `Cache-Control: public, max-age=31536000, immutable` em `/assets/*` e `Cache-Control: no-cache` em todo caminho fora de `/assets/` (por exemplo, com a regra de origem `/((?!assets/).*)`), o que cobre `index.html` e as rotas reescritas para ele | Reduz exposição de página embutida em outro site e de adivinhação de tipo de arquivo. Os arquivos gerados pelo Vite têm nome com hash, então podem ser guardados para sempre, e o `index.html` precisa ser revalidado a cada visita para pegar a versão nova |
| Política de conteúdo (CSP) | Uma tag `meta http-equiv="Content-Security-Policy"` gerada no `index.html` pelo Vite só na construção, a partir de `VITE_API_URL`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' <origem da API>; object-src 'none'; base-uri 'self'; form-action 'self'` | Fecha NFR5.6 e NFR5.7 pelo navegador: um script injetado ou um recurso externo é recusado. A origem da API vem da mesma variável do ApiClient, então o endereço fica em um só lugar e não vai para dentro do `vercel.json`. `data:` em imagens é necessário porque o CSS do Bootstrap embute ícones SVG. A política só vale na construção; o servidor de desenvolvimento do Vite injeta código inline para recarga rápida e não a recebe |
| Redirecionamento de rotas | `vercel.json` reescreve qualquer caminho que não seja arquivo para `/index.html` | O React Router resolve rotas no navegador (por exemplo `/entrar`); sem a regra, recarregar a página em uma rota interna daria 404 |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Vercel (hospedagem estática e CDN) | cdn | Plano Hobby; projeto único; ramo `master`; construção na própria Vercel | Entrega os arquivos gerados. Limites de tráfego e de minutos de construção do plano gratuito; ao estourar, o site pode ficar indisponível até o ciclo seguinte (risco aceito para uma demonstração) |
| DNS e certificado (HTTPS) | dns | Gerenciados pela Vercel para `*.vercel.app` | Sem domínio próprio. Se um dia houver um domínio, a origem liberada no CORS da API muda junto |
| Banco de dados | n/a | nenhum | Sem dados próprios; tudo está na API existente |
| Cache | n/a | nenhum além do cache do navegador e do CDN, controlado pelos cabeçalhos acima | Sem camada de cache própria |
| Fila, busca, balanceador | n/a | nenhum | Não aplicável a um site estático |
| API Jornada Bíblica | dependência externa | Servidor existente, fora desta parte; precisa estar em `https` na publicação (NFR5.5) | Onde a API é publicada ainda não está definido; sem isso `VITE_API_URL` não pode ser preenchida |

## Pré-requisitos e ações fora deste repositório

| Item | Dono | Quando |
|---|---|---|
| O repositório do front-end precisa estar em um serviço de Git que a Vercel lê (por exemplo, GitHub) | você | Antes da primeira publicação |
| Liberar o CORS na API: origem `https://<projeto>.vercel.app` (conhecida só depois do primeiro projeto Vercel criado) e `http://localhost:5173` (desenvolvimento). A API hoje não tem CORS e o navegador bloqueia as chamadas | você, na API | Antes da primeira publicação, e já antes do ponto de verificação local da fatia inicial |
| A API publicada precisa responder em `https` | você | Antes da primeira publicação |
| Criar o projeto na Vercel e preencher `VITE_API_URL` | você | Primeira publicação (Code Generation prepara os arquivos; o painel é feito à mão) |
| Ligar a verificação em dois passos na conta da Vercel e do Git | você | Antes da primeira publicação (quem controla a conta controla o site) |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Projeto Vercel, `vercel.json` e script da política de conteúdo | u1-conta | u2-biblia, u3-quiz, u4-extras (todas rodam no mesmo site) | A política de conteúdo precisa permitir só a origem da API; se uma parte futura chamar outra origem (por exemplo, a API do Texto Bíblico), ela deve alterar a política de forma explícita |
| Variável `VITE_API_URL` | u1-conta | u2-biblia, u3-quiz, u4-extras | Pública (vai para o pacote do site); não pode guardar segredo |

## O que ficou sem mudança no desenho de segurança

- A correção do NFR5.7 sobre a busca de referências externas fica em `cicd-pipeline.md` (passo do `verify`), porque o desenho de segurança já foi revisado: o `verify` procura referências carregáveis (atributos `src` e `href` com `http(s)://` em `index.html`, e `url(http...)` ou `@import` no CSS), e não todo texto `http://`, que acusaria sempre o namespace `http://www.w3.org/2000/svg` embutido pelo Bootstrap. A política de conteúdo acima é a barreira real.
- A validade do token continua desconhecida (configuração da API).

## Em aberto

- Origem exata do site (`<projeto>.vercel.app`): só existe depois de criar o projeto.
- Local de publicação da API (precisa de `https`).
- Verificar no navegador se a política `style-src 'self'` não quebra algum componente do React Bootstrap; se quebrar, a correção é pontual e registrada no Code Generation.
