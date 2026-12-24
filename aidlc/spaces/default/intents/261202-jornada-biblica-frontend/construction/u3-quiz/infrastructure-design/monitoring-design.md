# Desenho de Monitoramento — u3-quiz

Base: `monitoring-design` da u1-conta (site estático, sem coleta de dados de uso, sem serviço de terceiros), `performance-design` e `security-design` desta parte. Nada do que existe muda; só entram itens ao que se confere à mão.

## Princípios

- Os mesmos da u1-conta: sem analytics, sem rastreador, sem registro de erro enviado para fora.
- Falhas das três chamadas aparecem na tela da pessoa, no lugar de cada uma, com "Tentar de novo".

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Resultado da construção a cada integração | Painel e e-mail da Vercel (herdado) | Construção com sucesso | Uma falha deixa a versão anterior no ar |
| Rodada completa contra a API local ou publicada | Verificação manual no ponto de verificação | Carregar, responder certo e errado, avançar, resultado com pontuação e jogar de novo | Confirma o contrato 3 e a pré-verificação de CORS |
| Percurso só com o teclado | Verificação manual | Foco visível e no destino certo em cada passo | NFR4.2 |
| Violações da política de conteúdo | Console do navegador contra o resultado da construção (`npm run build` e depois `npx vite preview --port 5173 --strictPort`, com o servidor de desenvolvimento parado, para que a origem seja a mesma liberada no CORS) | Zero violações | NFR5.7 |
| Três navegadores e 1024 px | Verificação manual | Rodada sem rolagem horizontal | NFR2.1, NFR3.1 |
| Contraste | Lighthouse (Acessibilidade) e a conta registrada em `nfr-requirements/performance-requirements.md` (NFR4.1) para os desativados e travados | Sem falha; pelo menos 4,5:1 | NFR4.1; o Lighthouse ignora controles desativados |

## Alerts

Os mesmos da u1-conta. Esta parte não acrescenta alerta: não há comportamento de servidor a vigiar.

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Disponibilidade do quiz | Nenhum SLO formal: não há requisito de disponibilidade; depende do site e da API | n/a |

## Verificação pós-publicação (manual)

Acrescenta ao roteiro da u1-conta:

1. Sem login, abrir `https://<projeto>.vercel.app/quiz`: vai para Entrar e, depois do login, volta ao quiz.
2. Jogar uma rodada até o resultado e conferir a pontuação total.
3. Recarregar no meio de uma rodada: começa uma rodada nova.
4. Conferir no console: sem erro de CORS e sem violação de política de conteúdo.

## Logs & Tracing

Sem mudança: logs de construção na Vercel; sem logs de execução de servidor.

## Em aberto

- O mesmo da u1-conta: registro de erros do navegador fora do escopo.
