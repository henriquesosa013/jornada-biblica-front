# Evidências — Descoberta de Práticas

## O que foi inspecionado

- **Tipo de projeto**: greenfield. A árvore de trabalho não contém código de aplicação; o `git status` inicial mostra apenas `aidlc/spaces/default/intents/` como não rastreado, e há um único commit (`9a314e7`, "Configura AI-DLC para Claude Code"). Não há histórico, CI ou configuração de deploy para inferir práticas.
- **Fonte dos padrões**: `aidlc/spaces/default/memory/org.md` (Way of Working, Walking Skeleton, Testing Posture, Deployment, Code Style), tratado como padrões sugeridos, não como fatos da equipe.
- **Artefatos de ideação lidos**: `intent-statement.md`, `feasibility-assessment.md`, `constraint-register.md` e `scope-document.md` (em `ideation/`).
- **Ramos do git**: `git branch --list` mostra apenas `master` (ramo atual).
- **Estado de re-execução**: `memory/team.md` está vazio; não há prática afirmada anterior.

## O que foi inferido (hipóteses, a confirmar)

- Equipe de uma pessoa só (C-O1) leva a trabalho solo, sem revisão de terceiros.
- Pouca experiência com front-end (C-O2) e sequência preferida começando por conta, login e conexão com a API (scope-document) sustentam propor o esqueleto de ponta a ponta e test-after.
- Publicação simples e gratuita (C-T3), sem orçamento definido (C-O3) e sem usuários reais (C-R1) sustentam propor um único ambiente com deploy automático ao integrar, sem aprovação manual de produção.
- Plano `mvp`: o padrão de `org.md` acrescenta piso de 80% de cobertura e execução automatizada antes de integrar; proposto como ponto de partida, não confirmado.
- A stack de front-end ainda não foi escolhida; por isso ferramentas de teste, formatador e linter ficam indefinidos.

## Pontos levantados antes da entrevista e sua resolução

1. **Incompatibilidade de ramo** (resolvida): o padrão de `org.md` é `main`, mas o repositório só tem `master`. A pessoa escolheu `master` (Q1), então `- **Integration branch**: master`; não há migração para `main`.
2. Estilo de ramificação: resolvido em Q2 (tronco único, squash por Bolt).
3. Esqueleto de ponta a ponta: resolvido em Q3 (sim). A escolha entre continuar automaticamente ou revisar cada checkpoint segue para o início da Construção.
4. Metodologia de testes: resolvida em Q4 (test-after) e piso de cobertura em Q5 (padrão mantido).
5. Modelo de deploy: resolvido em Q6; o serviço de hospedagem específico continua em aberto.
6. Estilo de código: resolvido em Q7 (adiar a escolha de ferramentas); as ferramentas continuam em aberto.
7. Regras rígidas: resolvido em Q8 (nenhuma); `discovered-rules.md` fica com `None.` nas duas seções.

## Decisões da entrevista

Todas as perguntas foram respondidas e o resumo consolidado foi confirmado com "Looks correct".

- **Q1 (ramo de integração)**: A, `master`, o ramo que já existe.
- **Q2 (integração do trabalho)**: A, tudo no mesmo ramo, cada pedaço de trabalho (Bolt) vira um único commit (squash), sem ramos de longa duração.
- **Q3 (fatia fina de ponta a ponta)**: A, sim, começar por criar conta e entrar contra a API local e a publicada.
- **Q4 (quando escrever os testes)**: A, depois do código de cada parte (test-after).
- **Q5 (cobertura mínima)**: A, manter o padrão: 80% das linhas e testes automáticos antes de integrar.
- **Q6 (publicação)**: A, automática a cada integração, em um único ambiente público de demonstração, sem aprovação manual.
- **Q7 (estilo de código)**: A, adiar a escolha de formatador e linter até a ferramenta de front-end ser escolhida, seguir as convenções da linguagem; falha da verificação bloqueia a integração.
- **Q8 (regras rígidas)**: A, nenhuma por enquanto.

## Incerteza remanescente

- Serviço de hospedagem gratuito e uso de pipeline de CI não foram definidos.
- Ferramentas de teste, cobertura, formatador e linter dependem da ferramenta de front-end, ainda não escolhida.
- O modo de checkpoints da Construção (continuar automaticamente ou revisar cada um) será decidido no início da Construção.
- Greenfield: não há histórico nem CI para validar essas práticas contra a realidade; todas vêm das respostas da pessoa.

## Participantes

Sem agentes de apoio (colaboradores desligados): somente o líder (`aidlc-pipeline-deploy-agent`) redigiu o rascunho; nenhum arquivo de contribuição foi escrito.
