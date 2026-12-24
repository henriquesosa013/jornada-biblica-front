# Verificação do fim da Construção

**Veredito: não passou por completo.** O código está pronto e verificado. Resta a publicação (NFR8, NFR8.1), que só pode ser conferida com o site no ar; a pessoa aceitou essa pendência em Build and Test, em 2026-12-23.

## Conferência

| Item | Resultado |
|---|---|
| As quatro partes construídas e testadas (u1-conta, u2-biblia, u3-quiz, u4-extras) | sim; 270 testes, 99,11% de linhas |
| Requisitos funcionais e critérios de aceitação | todos cobertos; AC1.1.5 e AC3.3.1 dependem da API |
| Conferência automática entre as partes (`cross-unit-traceability.md`) | falhou em 3 itens: NFR6, NFR7 e NFR8 |
| A CI roda os comandos de Build and Test | sim: `npm run verify` no GitHub Actions e na Vercel |

## Itens em aberto

| Item | Situação | Quem resolve |
|---|---|---|
| NFR6 (configuração), NFR7 (testes e estilo) | atendidos, com evidência na matriz de `build-and-test-summary.md`; só falta a linha na rastreabilidade do código | nenhuma ação necessária para o site |
| NFR8 (publicação automática), NFR8.1 | configurados em `vercel.json`; não verificados | a pessoa, na primeira publicação |
| NFR2.1 (navegadores) | Chrome 159 e Edge 159 passaram; Firefox e versões anteriores não rodaram | a pessoa |

## Conclusão

A passagem para a Operação não é feita aqui: as etapas dela estão fora deste plano. Antes de publicar, siga a lista de `construction/ci-pipeline/ci-config.md` ("Para começar a valer") e as conferências à mão de `quality-gates.md`.
