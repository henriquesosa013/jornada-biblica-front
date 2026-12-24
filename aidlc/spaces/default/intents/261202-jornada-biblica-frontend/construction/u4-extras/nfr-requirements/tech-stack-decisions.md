# Decisões de Tecnologia — u4-extras

Base: `tech-stack-decisions.md` das partes anteriores, `requirements` (NFR6 a NFR8), `functional-spec` e `contract-summary`. Nenhuma tecnologia nova.

## Escolhas

| Tema | Decisão | Origem |
|---|---|---|
| Telas | React com Vite, JavaScript | u1-conta |
| Rotas | Entrada nova no registro de áreas: `/perfil`, com login | contrato 4 |
| Componentes visuais | Bootstrap e React Bootstrap, tema da u1-conta; `EstadoDaChamada` reaproveitado | u1-conta |
| Chamadas | ApiClient, método `request`; única mudança: `cache: 'no-store'` nas chamadas com login | u1-conta; NFR5.1 |
| Estado | Estado do próprio componente; sem biblioteca | simplicidade |
| Testes | Vitest, Testing Library, MSW | NFR7 |

## Requisitos detalhados

| ID | Requisito | Como verificar |
|---|---|---|
| NFR6.1 | A parte usa o ApiClient já configurado; nenhum endereço no código | Busca nos arquivos da parte |
| NFR7.1 | Cada fluxo (E1 a E3) tem teste automático com a API simulada | Relatório de testes |
| NFR7.2 | Cobertura de linhas de pelo menos 80% no projeto inteiro | Piso já configurado |
| NFR7.3 | A verificação de estilo vale para os arquivos novos | `npm run verify` |
| NFR8.1 | Publicação herdada, sem mudança; a reescrita de rotas já cobre `/perfil` | Recarregar `/perfil` depois de publicar |

## Mudanças em arquivos que já existem

| Arquivo | Mudança |
|---|---|
| `src/app/areas.js` | Entrada "Perfil" logo depois do Quiz (a ordem do registro é a do menu: Bíblia, Quiz, Perfil, Sair) |
| `src/app/Home.jsx` | O lugar reservado recebe o cartão do versículo |
| `src/shared/apiClient.js` | `cache: 'no-store'` nas chamadas com login |
| `src/test/server.js` | Resposta padrão para `/bible/verseday` (o `/users/me` padrão já tem nome e e-mail) |
| Testes da casca | Ajustes que o item de menu novo exigir |

## Alternativas consideradas

| Decisão | Rejeitada | Motivo |
|---|---|---|
| Adaptador próprio para o perfil | Reaproveitar o `lerPontuacao` do quiz | o quiz descarta nome e e-mail de propósito |
