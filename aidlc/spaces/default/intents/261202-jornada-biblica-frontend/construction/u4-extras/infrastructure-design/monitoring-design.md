# Desenho de Monitoramento — u4-extras

Base: `monitoring-design` da u1-conta (sem coleta de dados de uso), `performance-design` e `security-design` desta parte. Só entram itens ao que se confere à mão.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Versículo na página inicial contra a API local | Verificação manual | O cartão aparece com texto e referência | Confirma CORS e o contrato 2 |
| API desligada | Verificação manual | Página inicial normal, sem o cartão | AC4.1.2 |
| Perfil contra a API local | Verificação manual | Nome, e-mail e pontuação | AC5.1.1 |
| Política de conteúdo | Console, contra `npm run build` e `npx vite preview --port 5173 --strictPort` | Zero violações | NFR5.7 |
| Três navegadores | Verificação manual da página inicial com o cartão e de `/perfil` no Chrome, Edge e Firefox | Mesmo comportamento | NFR2.1 |
| Largura de 1024 px | Verificação manual com versículo longo e nome ou e-mail longos | Sem rolagem horizontal | NFR3.1 |
| Contraste | Lighthouse (Acessibilidade) na página inicial e em `/perfil` | Sem falha de contraste | NFR4.1 |

## Alerts

Os mesmos da u1-conta; nada novo.

## SLIs / SLOs

Sem SLO formal: o versículo é item desejável e o perfil depende da API.

## Verificação pós-publicação (manual)

1. Página inicial em janela anônima: o cartão aparece.
2. Entrar, abrir "Perfil" e recarregar a página: os dados aparecem de novo.
3. Sair: "Perfil" some do menu e `/perfil` leva a Entrar.
