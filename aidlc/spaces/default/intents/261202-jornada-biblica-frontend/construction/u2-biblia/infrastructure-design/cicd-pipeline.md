# Pipeline de Entrega — u2-biblia

Base: `cicd-pipeline` da u1-conta (a hospedagem constrói a partir do repositório; o `verify` roda na máquina antes de integrar, com um gancho `pre-push`), `infrastructure-specification.md` desta parte e as regras da equipe (`team.md`, Deployment). Esta parte usa o pipeline da u1-conta sem mudança.

## O que muda e o que não muda

| Aspecto | Situação |
|---|---|
| Etapas (instalação, estilo, testes e cobertura, construção local, referências externas, auditoria, integração, construção de publicação, publicação, verificação pós-publicação) | Sem mudança |
| O `verify` | Continua o mesmo comando (`npm run verify`). Os testes novos da Bíblia entram sozinhos nele, porque ficam em `src/bible/` e o executor já cobre `src/**`; o piso de 80% de linhas é do projeto inteiro e não é alterado |
| Verificação de referências externas | Sem mudança; a área não acrescenta arquivo estático externo nem fonte |
| Estratégia e reversão | Sem mudança: substituição atômica a cada publicação; reversão pelo painel da Vercel ou `git revert` do commit do Bolt |
| Segredos e configuração | Sem mudança: só `VITE_API_URL`, pública, definida na u1-conta; a área não lê configuração própria |
| Pré-requisitos do primeiro deploy | Os mesmos da u1-conta; esta parte não acrescenta nenhum |

## O que a u1-conta já garante e esta parte usa

| Item | Onde está | Efeito sobre a Bíblia |
|---|---|---|
| Alvo de compilação (`build.target` nas duas últimas versões de Chrome, Edge e Firefox) | `vite.config.js`, etapa de construção do `verify` e de `build:publish` | O código novo da área é compilado para o mesmo alvo (NFR2.1) |
| `check:build` (sem referência externa carregável; política de conteúdo presente com a origem da API) | `build/check-build.js`, etapa do `verify` depois da construção | Reprova se a área trouxer um recurso externo (NFR5.7) |
| `npm ci` e `npm audit --audit-level=high` | `package.json` (`audit` e `verify`) e construção da Vercel | A área não acrescenta dependência; o arquivo de travamento não muda e a auditoria segue valendo (NFR5.8) |

## Gates específicos desta parte

| Gate | Onde | O que bloqueia |
|---|---|---|
| Testes da Bíblia (fluxos B1 a B6, leitura do endereço, adaptador das chamadas, gancho de leitura, contraste dos desativados em `bible.css`) | `verify`, etapa de testes | Falha de teste ou cobertura abaixo de 80% do projeto inteiro bloqueia a integração (pelo gancho `pre-push`) |
| Regra de estilo sem HTML bruto e sem estado derivado dentro de efeito | `verify`, etapa de estilo | Erro de estilo bloqueia a integração |
| Mudança nos arquivos da u1-conta (`areas.js`, `AppShell.jsx`, `AppShell.test.jsx`) | `verify` | Os testes da u1-conta continuam passando junto com os novos; uma regressão bloqueia |

Como na u1-conta, o gancho pode ser contornado e nada no servidor reforça o `verify`; o que segura a publicação é a falha da construção de publicação. O estágio CI Pipeline do plano pode acrescentar uma verificação automática sem alterar nada daqui.

## Em aberto

- Os mesmos da u1-conta: se o CI Pipeline acrescenta verificação automática, e o limite exato da reversão no plano gratuito.
