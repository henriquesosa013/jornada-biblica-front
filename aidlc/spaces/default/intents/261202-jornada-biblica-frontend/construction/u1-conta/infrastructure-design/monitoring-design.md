# Desenho de Monitoramento — u1-conta

Base: `infrastructure-specification.md`, `performance-design`, `security-design`, `logical-components`. O NFR Design desta parte não produziu um documento de observabilidade (não há requisito de origem), então este desenho define só o necessário para um site estático de demonstração, sem custo e sem coletar dados das pessoas.

## Princípios

- Sem servidor, não há métrica de servidor. O que se observa é a publicação e o comportamento no navegador.
- Nenhum serviço de terceiros recebe dados de uso: sem analytics, sem rastreador, sem registro de erro enviado para fora. Isso mantém a política de conteúdo restrita à origem da API (NFR5.7) e nada sobre quem usa o site sai do navegador (NFR5.1, NFR5.2).
- O estado "API fora do ar" já é tratado na tela (`unavailable`, NFR1.3), e é a pessoa que o vê.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Resultado da construção a cada integração | Painel e e-mail da Vercel | Construção com sucesso | Uma construção que falha (por exemplo, `VITE_API_URL` ausente ou sem `https`) deixa a versão anterior no ar, e você precisa saber |
| Tempo até a página abrir e ficar utilizável | Lighthouse no navegador, rodado à mão no ponto de verificação | Sem limite numérico por falta de requisito (a seção Orçamento do `performance-design` o deixa para a medição) | Reavaliar o orçamento de tamanho se a abertura parecer lenta |
| Funcionamento nos três navegadores (NFR2.1) | Verificação manual no ponto de verificação: as telas de cadastro e entrada nas duas últimas versões de Chrome, Edge e Firefox | Fluxos completam e o layout não quebra nos três | O alvo de compilação do Vite (`cicd-pipeline.md`, etapa 4) só vale se confirmado em cada navegador |
| Contraste e acessibilidade por tela (NFR4.1) | Auditoria Lighthouse, categoria Acessibilidade, rodada à mão em cada tela | Nenhuma falha de contraste (mínimo 4,5:1) | A medição de abertura acima é de desempenho; esta é a de contraste |
| Chamadas à API com falha vistas pelo ApiClient | Console do navegador, à mão, durante a verificação | Nenhuma falha inesperada nos fluxos de cadastro, entrada e saída | O ApiClient mapeia os erros para `unavailable`, `bad-credentials` e os demais; uma falha de CORS aparece como `unavailable` |
| Violações da política de conteúdo | Console do navegador, à mão, durante a verificação | Zero violações | Confirma que nada externo é carregado (NFR5.7) e que a origem da API está correta |
| Uso do plano gratuito da Vercel | Painel da Vercel | Abaixo do limite mensal | Passar do limite pode tirar o site do ar |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Falha de construção | A construção em `master` termina com erro | P2 (resolver no mesmo dia; a versão anterior continua no ar) | E-mail da conta Vercel (notificação padrão do projeto) |
| Site fora do ar ou sem a API | Entrada ou cadastro falham na verificação após a publicação | P2 | Você, no teste manual pós-publicação (abaixo) |
| Limite do plano próximo | Aviso de uso do plano | P3 | E-mail da conta Vercel |

Nenhum alerta é de plantão (P1): é uma demonstração pessoal, sem usuários que dependam dela.

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Disponibilidade do site | Nenhum SLO formal: não há requisito de disponibilidade, e a hospedagem gratuita não oferece garantia. Meta informal: a página abre e permite entrar quando você a testa | n/a |
| Falha de publicação sem aviso | Zero: toda construção falha gera e-mail | A cada integração |

## Verificação pós-publicação (manual)

Roteiro curto, feito depois de cada publicação que mexa em rotas, cabeçalhos ou na política de conteúdo, e sempre na primeira (o item 6 só nela):

1. Abrir `https://<projeto>.vercel.app` em uma janela anônima: a página deve carregar sem aviso no console.
2. Recarregar a página em uma rota interna (por exemplo, a de entrar): deve abrir a tela, não um 404.
3. Cadastrar uma conta nova e entrar: o fluxo deve completar contra a API publicada. Uma falha aqui, com a tela mostrando indisponibilidade, quase sempre é CORS (origem do site não liberada na API).
4. Conferir no console que não há violação da política de conteúdo.
5. Sair e entrar de novo: a sessão deve acabar e recomeçar sem erro.
6. Só na primeira publicação: criar um ramo de teste, enviá-lo e conferir no painel da Vercel que ele não gera deploy (confirma o passo "Ignored Build Step"); depois apagar o ramo.

## Logs & Tracing

- Logs de construção: guardados pela Vercel, visíveis no painel; são a única fonte de diagnóstico de publicação.
- Logs de execução: não existem (site estático); o navegador da pessoa tem o console.
- Rastreamento: não há; a API não tem identificador de rastreio e o site não precisa de um.
- Painéis: o próprio painel da Vercel (construções e uso). Nenhum painel próprio.

## Em aberto

- Registro de erros do navegador (por exemplo, enviar falhas de tela a um serviço): fora do escopo por enquanto; se vier, precisa de decisão de privacidade e de ajuste na política de conteúdo.
- Verificar o comportamento de reversão da Vercel no plano gratuito na primeira publicação (ver `cicd-pipeline.md`).
