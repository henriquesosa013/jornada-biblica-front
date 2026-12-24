# Perguntas de Infrastructure Design — u1-conta

Esta parte é um site estático (arquivos gerados pelo Vite) que roda no navegador e conversa com a API existente. Não há servidor, banco de dados nem fila a provisionar. O que falta decidir é onde os arquivos ficam publicados e quem faz a construção. As restrições já aprovadas: publicação simples e gratuita, sem orçamento de hospedagem, um único ambiente público, publicação automática a cada integração no ramo principal (`team.md`, seção Deployment).

## Q1. [Desenvolvedor] Onde publicar o site?

Contexto: o serviço escolhido define como o site recebe os cabeçalhos de segurança (que ficaram em aberto no desenho de segurança, NFR5.5 e NFR5.7), como as rotas do React Router funcionam ao recarregar a página, e qual endereço (origem) você terá de liberar no CORS da API.

- A. Cloudflare Pages (plano gratuito). Aceita arquivo de cabeçalhos e de redirecionamento dentro do próprio projeto; recarregar uma rota interna funciona; HTTPS automático; endereço `*.pages.dev`.
- B. Netlify (plano gratuito). Também aceita arquivo de cabeçalhos e de redirecionamento; HTTPS automático; endereço `*.netlify.app`.
- C. GitHub Pages (gratuito). Não aceita cabeçalhos próprios (a política de conteúdo teria de ir numa tag dentro da página, que cobre menos) e recarregar uma rota interna exige um truque de página 404; endereço `*.github.io`.
- X. Other (please specify)

[Answer]: X. Vercel (plano gratuito Hobby; aceita cabeçalhos e redirecionamento em `vercel.json`; endereço `*.vercel.app`)

## Q2. [Desenvolvedor] Quem constrói e publica o site a cada integração?

Contexto: define se o comando `verify` (testes, estilo, auditoria de dependências, busca de referências externas) bloqueia a publicação ou só acompanha. O CI Pipeline é uma etapa seguinte do plano; esta escolha só diz o que o desenho deve prever.

- A. O próprio serviço de hospedagem constrói a partir do repositório, a cada integração no ramo principal, usando `build:publish`. Mais simples, sem arquivo de pipeline; o `verify` roda na sua máquina antes de integrar e não bloqueia a publicação.
- B. Um pipeline no GitHub Actions roda `verify` e `build:publish` e só então envia os arquivos prontos ao serviço. Um pouco mais de configuração; uma falha no `verify` impede a publicação. Gratuito para repositório público.
- X. Other (please specify)

[Answer]: A. O próprio serviço de hospedagem constrói a partir do repositório, a cada integração no ramo principal, usando `build:publish`; o `verify` roda na máquina antes de integrar.

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
