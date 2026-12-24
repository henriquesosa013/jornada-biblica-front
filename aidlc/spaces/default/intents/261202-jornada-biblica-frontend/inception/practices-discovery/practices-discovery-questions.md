# Practices Discovery — Perguntas

Contexto: não há código nem histórico neste projeto, então não há evidência a inferir. As propostas abaixo vêm dos padrões do framework e do que já foi decidido (trabalho solo, publicação gratuita, plano `mvp`). Nada é fato da equipe até você confirmar.

## Q1. [Fluxo de trabalho] Em qual ramo do git o trabalho será integrado?

O repositório só tem o ramo `master`. O padrão do framework é `main`.

- A. `master`, o ramo que já existe
- B. `main`, o padrão do framework (o ramo teria que ser criado ou renomeado)
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q2. [Fluxo de trabalho] Como prefere integrar cada pedaço de trabalho?

- A. Tudo no mesmo ramo, e cada pedaço de trabalho vira um único commit (squash), sem ramos de longa duração
- B. Um ramo curto por pedaço de trabalho, integrado por pull request, mesmo trabalhando sozinho
- C. Commits diretos no ramo, sem ramos intermediários nem squash
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q3. [Fluxo de trabalho] Construir uma fatia fina de ponta a ponta primeiro? Um walking skeleton é uma versão mínima que roda de ponta a ponta, construída antes para provar que as peças se conectam antes de entrarem as funções reais.

A fatia proposta seria criar conta e entrar, funcionando contra a API local e a publicada.

- A. Sim, começar por essa fatia
- B. Não, construir tela por tela, sem uma fatia inicial
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q4. [Qualidade] Quando escrever os testes?

- A. Depois de escrever o código de cada parte (a ordem padrão do framework)
- B. Antes de escrever o código de cada parte (TDD)
- C. Misto: alguns testes antes e outros depois
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q5. [Qualidade] Qual o nível mínimo de cobertura de testes?

O padrão para o plano `mvp` é cobrir ao menos 80% das linhas de código e rodar os testes automaticamente antes de integrar. Um valor menor que você escolher passa a valer como piso do projeto.

- A. Manter o padrão: 80% das linhas e testes automáticos antes de integrar
- B. Um piso menor, por ser um projeto de estudo (diga qual valor em Other)
- C. Sem piso de cobertura
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q6. [Entrega] Como publicar o front-end?

- A. Publicar automaticamente a cada integração, em um único ambiente público de demonstração, sem aprovação manual
- B. Publicar manualmente, quando eu decidir
- C. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q7. [Desenvolvimento] Como cuidar do estilo do código (formatação e verificação automática)?

A ferramenta de front-end ainda não foi escolhida, então as ferramentas de estilo seriam escolhidas junto com ela.

- A. Adiar até a escolha da ferramenta e seguir as convenções da linguagem; falha da verificação bloqueia a integração
- B. Quero regras de estilo específicas (diga quais em Other)
- C. Sem formatador nem verificador automático
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q8. [Gestão] Há alguma regra rígida que deva valer sempre ou nunca neste projeto?

- A. Nenhuma por enquanto
- B. Sim, tenho regras a registrar (descreva em Other)
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
