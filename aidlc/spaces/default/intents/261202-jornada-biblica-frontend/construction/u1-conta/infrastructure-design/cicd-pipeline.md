# Pipeline de Entrega — u1-conta

Base: `infrastructure-specification.md`, `monitoring-design.md`, `security-design` (NFR5.5, NFR5.7, NFR5.8), `performance-design` e `infrastructure-design-questions.md` (Q2: a própria hospedagem constrói a partir do repositório; o `verify` roda na máquina). Regras da equipe (`team.md`, Deployment): publicar a cada integração no ramo de integração, um único ambiente, sem aprovação manual, sem custo.

## Visão geral

```
Máquina local                           Git                      Vercel
npm ci -> npm run verify  --integra-->  master  --dispara-->     npm ci -> npm run build:publish -> dist -> produção
(estilo, testes, cobertura,                                      (falha se VITE_API_URL ausente ou sem https)
 construção local, auditoria,
 busca de referências externas)                                  -> verificação pós-publicação (manual)
```

O `verify` roda antes de integrar (regra da equipe: a verificação roda automaticamente antes de integrar e uma falha bloqueia a integração). Como a equipe é uma pessoa só e a Vercel é quem constrói, esse bloqueio é local, não do servidor: um gancho do Git `pre-push` (arquivo versionado em `.githooks/pre-push`, ativado com `git config core.hooksPath .githooks`, sem dependência extra) roda `npm run verify` a cada `git push` e recusa o envio se falhar. Isso cobre o "automático antes de integrar" para o uso normal, mas pode ser contornado (`git push --no-verify`) e não vale em outra máquina que não tenha ativado o gancho. Nada no servidor impede um push sem `verify`: a Vercel publica no push rodando só `build:publish`, e o que segura a publicação é só a falha dessa construção. Esta é uma troca consciente (Q2): sem arquivo de pipeline e sem configuração a mais, ao custo de depender da disciplina de rodar o `verify` antes de integrar. O estágio CI Pipeline do plano pode acrescentar uma verificação automática sem alterar nada do que está abaixo.

## Etapas

| Etapa | Onde | O que faz | Gate (o que bloqueia) |
|---|---|---|---|
| 1. Instalação | Máquina e Vercel | `npm ci`, a partir do arquivo de travamento versionado | Falha se o travamento e o `package.json` divergirem (NFR5.8) |
| 2. Estilo | Máquina (`verify`) | ESLint e Prettier; uma regra proíbe a inserção de HTML bruto (`dangerouslySetInnerHTML`) | Erro de estilo bloqueia a integração (NFR5.6) |
| 3. Testes e cobertura | Máquina (`verify`) | Vitest com Testing Library e MSW; mínimo de 80% de linhas | Falha de teste ou cobertura abaixo de 80% bloqueia a integração (regra da equipe) |
| 4. Construção local | Máquina (`verify`) | `vite build` em modo local (aceita `http://localhost`), com `build.target` fixado nas duas últimas versões de Chrome, Edge e Firefox (NFR2.1; a mesma configuração vale em `build:publish`) | Erro de construção bloqueia a integração |
| 5. Referências externas | Máquina (`verify`) | Busca de recursos carregáveis fora da origem: ver "Correção do NFR5.7" | Achar uma referência externa bloqueia a integração (NFR5.7) |
| 6. Auditoria de dependências | Máquina (`verify`) | `npm audit --audit-level=high` | Vulnerabilidade alta ou crítica bloqueia; sem rede, o passo falha e avisa que não conseguiu auditar (NFR5.8) |
| 7. Integração | Git | Gancho `pre-push` roda o `verify` (etapas 1 a 6); integra em `master` por squash, um commit por Bolt (regra da equipe) | O gancho recusa o envio se o `verify` falhar; contornável com `--no-verify`. Nenhum gate manual além disso |
| 8. Construção de publicação | Vercel | `npm ci` e `npm run build:publish` (modo de publicação do Vite: confere `VITE_API_URL` antes de gerar arquivos, injeta a política de conteúdo) | Falha de construção mantém a versão anterior no ar e dispara e-mail (`monitoring-design`) |
| 9. Publicação | Vercel | Envia `dist` à produção e aplica `vercel.json` | Nenhum gate manual (regra da equipe) |
| 10. Verificação pós-publicação | Você, manual | Roteiro de cinco passos de `monitoring-design.md` | Falha dispara reversão ou correção |

O nome exato da regra do ESLint é escolhido no Code Generation, junto com a configuração do ESLint.

## Correção do NFR5.7: busca de referências externas

O `security-design.md` (NFR5.7) diz que o `verify` procura `http://` e `https://` no `index.html` e nos arquivos gerados. Essa busca ampla falharia sempre: o CSS do Bootstrap embute SVGs com `http://www.w3.org/2000/svg`, e pacotes de bibliotecas trazem URLs de documentação em texto. Esses textos não são recursos carregados. O desenho de segurança já foi revisado e aprovado, então a correção vale aqui, no lugar daquele texto, como a correção da ADR-003 vale no `security-design.md`:

| Onde procurar | O que procurar | Exceção permitida |
|---|---|---|
| `index.html` gerado | atributos `src` e `href` com `http://` ou `https://` | o endereço da API configurado |
| CSS gerado | `@import` e `url(...)` com `http://` ou `https://` | nenhuma (os SVGs do Bootstrap entram como `data:`, não como endereço) |
| JavaScript gerado | nada (URLs em texto não são recursos carregados) | n/a |

Nesta mesma etapa o `verify` confere que o `index.html` gerado traz a tag da política de conteúdo e que o `connect-src` dela contém a origem da API configurada: a política é gerada pela construção em qualquer modo, então o passo a exercita antes da publicação (a verificação no navegador continua no roteiro pós-publicação).

O gate real é duplo: essa busca no `verify` pega o caso na máquina, e a política de conteúdo (`infrastructure-specification.md`) faz o navegador recusar qualquer recurso externo que escape. A busca é restrita a referências carregáveis para não bloquear integração por falso positivo.

## Estratégia de publicação e reversão

| Aspecto | Escolha | Motivo |
|---|---|---|
| Estratégia | Substituição atômica pela Vercel: cada publicação vira um deploy imutável e a produção passa a apontar para ele | Site estático, sem estado no servidor; sem necessidade de azul-verde nem canário |
| Reversão | Primeira opção: voltar ao deploy de produção anterior pelo painel da Vercel (Instant Rollback; no plano gratuito, confirmar na primeira publicação até qual deploy dá para voltar). Segunda opção: `git revert` do commit do Bolt e integrar de novo, que publica a versão anterior | Nada a desfazer em banco ou rede. O `git revert` sempre funciona e é o caminho garantido |
| Promoção entre ambientes | Não há: um único ambiente de produção | Decisão da equipe |
| Pré-visualização de outros ramos | Desligada (passo "Ignored Build Step" só constrói `master`) | Mantém um único endereço, o que a API precisa liberar no CORS |
| Flags de funcionalidade | Não há | Sem requisito; uma parte incompleta não é integrada |
| Artefatos | O `dist` fica na Vercel como deploy imutável; não há repositório de artefatos próprio | Sem custo e sem peça a mais |

## Segredos e configuração

| Item | Onde fica | Observação |
|---|---|---|
| `VITE_API_URL` | Variável de ambiente do projeto Vercel (produção) e arquivo local `.env.local`, não versionado | O endereço da API é público (vai para o pacote do site); não é segredo e não pode virar um (NFR5.5, NFR6.1) |
| Senhas, tokens, chaves de API | Nenhum segredo no repositório nem na construção | O site não tem segredo; o token da pessoa só existe no navegador dela (NFR5.2) |
| Acesso à conta Vercel e ao Git | Verificação em dois passos ligada | Quem controla a conta controla o site publicado |
| `.env.local` | Ignorado pelo Git (`.gitignore`) | Evita enviar configuração local ao repositório |

## Pré-requisitos para o primeiro deploy

1. Repositório do front-end em um serviço de Git que a Vercel leia.
2. API publicada em `https`.
3. Projeto Vercel criado com a configuração da seção Deployment de `infrastructure-specification.md`, e `VITE_API_URL` preenchida.
4. CORS da API liberado para a origem do site e para `http://localhost:5173`.

## Em aberto

- Se o estágio CI Pipeline vai acrescentar uma verificação automática (por exemplo, GitHub Actions rodando só o `verify` como verificação, sem publicar) é decisão daquele estágio.
- Limite exato da reversão no plano gratuito: confirmar na primeira publicação.
