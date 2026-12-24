# Pipeline de Entrega — u4-extras

Base: `cicd-pipeline` da u1-conta, `infrastructure-specification.md` desta parte e `team.md` (Deployment). Esta parte usa o pipeline sem mudança.

## O que muda e o que não muda

| Aspecto | Situação |
|---|---|
| Etapas e `npm run verify` | Sem mudança; os testes novos entram sozinhos e o piso de 80% é do projeto inteiro |
| `check:build`, auditoria, dependências | Sem mudança; nenhuma dependência nova |
| Estratégia e reversão | Substituição atômica; reversão pelo painel da Vercel ou `git revert` |
| Segredos e configuração | Só `VITE_API_URL`, já existente |

## Gates específicos desta parte

| Gate | Onde | O que bloqueia |
|---|---|---|
| Testes dos adaptadores, do cartão, do perfil e do `no-store` no ApiClient | `verify`, testes | Falha ou cobertura abaixo de 80% |
| Mudança em arquivos das partes anteriores (`areas.js`, `Home.jsx`, `apiClient.js`, testes) | `verify` | Os testes já existentes continuam passando |

Como antes, o gancho `pre-push` pode ser contornado; a etapa CI Pipeline do plano pode acrescentar verificação automática.

## Em aberto

- Os mesmos da u1-conta.
