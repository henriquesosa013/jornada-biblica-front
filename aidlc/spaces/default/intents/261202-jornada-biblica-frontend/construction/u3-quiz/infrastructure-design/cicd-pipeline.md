# Pipeline de Entrega — u3-quiz

Base: `cicd-pipeline` da u1-conta (a hospedagem constrói a partir do repositório; o `verify` roda na máquina antes de integrar, com um gancho `pre-push`), `infrastructure-specification.md` desta parte e as regras da equipe (`team.md`, Deployment). Esta parte usa o pipeline sem mudança.

## O que muda e o que não muda

| Aspecto | Situação |
|---|---|
| Etapas (instalação, estilo, testes e cobertura, construção local, referências externas, auditoria, integração, construção de publicação, publicação, verificação pós-publicação) | Sem mudança |
| O `verify` | Mesmo comando (`npm run verify`). Os testes novos ficam em `src/quiz/` e entram sozinhos; o piso de 80% de linhas é do projeto inteiro e não é alterado |
| Verificação de referências externas (`check:build`) | Sem mudança; a área não acrescenta arquivo externo |
| Estratégia e reversão | Sem mudança: substituição atômica; reversão pelo painel da Vercel ou `git revert` do commit do Bolt |
| Segredos e configuração | Sem mudança: só `VITE_API_URL`, pública; a área não lê configuração própria |
| Dependências | Nenhuma nova; `npm ci` e `npm audit` seguem valendo |

## Gates específicos desta parte

| Gate | Onde | O que bloqueia |
|---|---|---|
| Testes do quiz (redutor, `quizApi`, fluxos Q1 a Q6, sessão, envio único, leitura do código sem armazenamento) | `verify`, etapa de testes | Falha de teste ou cobertura abaixo de 80% bloqueia a integração (gancho `pre-push`) |
| Estilo (sem HTML bruto, sem estado derivado em efeito) | `verify`, etapa de estilo | Erro de estilo bloqueia |
| Mudança nos arquivos da u1-conta (`areas.js`, testes do AppShell e de fluxo, `src/test/server.js`) | `verify` | Os testes das partes anteriores continuam passando; uma regressão bloqueia |

Como na u1-conta, o gancho pode ser contornado; o que segura a publicação é a falha da construção de publicação. A etapa CI Pipeline do plano pode acrescentar uma verificação automática sem mudar nada daqui.

## Em aberto

- Os mesmos da u1-conta.
