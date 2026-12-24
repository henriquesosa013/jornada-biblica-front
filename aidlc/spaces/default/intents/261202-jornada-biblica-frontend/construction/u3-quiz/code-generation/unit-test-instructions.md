# Instruções de Teste — u3-quiz

Postura: test-after (cada camada é implementada e depois testada), estratégia Standard (5 a 8 testes por componente, mais integração dos fluxos principais), piso de 80% de linhas. Comandos rodam a partir da raiz do projeto, num terminal aberto em `C:\...` com a letra do disco maiúscula (com `c:\` minúsculo o Vitest falha com "failed to find the runner"). Não há nada a instalar nem a configurar: o executor é o que a u1-conta montou.

## Ferramentas

| Ferramenta | Uso |
|---|---|
| Vitest (ambiente `jsdom`) | executor dos testes |
| Testing Library (`@testing-library/react`, `user-event`, `jest-dom`) | renderizar a área e agir como a pessoa; busca por papel e nome |
| MSW | simula `GET /questions`, `POST /questions/answer` e `GET /users/me`, erros, lentidão e respostas fora do formato; respostas padrão em `src/test/server.js`, trocadas com `server.use(...)` |

## Comando de testes desta parte

```
npx vitest run src/quiz src/app
```

Roda os testes novos do quiz e os da casca (alterados por esta parte). Já é executável antes de escrever qualquer teste novo.

## Cobertura

```
npx vitest run src build --coverage
```

- Meta: pelo menos 80% de linhas (NFR7.2), do projeto inteiro. O piso está na configuração do Vitest e não será reduzido.
- Cobertura só de `src/quiz` pode reprovar o piso sem teste falhar, porque o piso mede o projeto todo.

## Comando único de verificação

`npm run verify`: estilo, testes com cobertura, construção local, verificação da construção e auditoria. A auditoria precisa de rede.

## Simulação da API (MSW)

- Respostas padrão do quiz em `src/test/server.js`: três perguntas sem a certa, envio respondido como certo, pontuação fixa; dados exportados.
- Cada teste troca por `server.use(...)`: lista vazia, mais de 3, repetidas, corpo fora do formato, `iscorrect` falso com e sem `correctAnswer`, 400 "você já respondeu essa pergunta", 400 "erro no token", 401, 500, resposta que nunca chega e resposta atrasada.
- Os tempos (1 s, 5 s, 60 s) usam o relógio simulado (`vi.useFakeTimers`).
- O envio único é contado no próprio handler do MSW (quantos `POST` chegaram).

## Dados de teste

- Perguntas fictícias curtas; uma com marcação (`<b>x</b>`) no texto e numa alternativa.
- O armazenamento local é limpo entre os testes; o roteador é o de memória.

## O que os testes automáticos não cobrem

| Item | Como é verificado |
|---|---|
| As três rotas de verdade (CORS com `Authorization`, `correctAnswer`, só perguntas novas) | à mão, com a API local ligada |
| Chrome, Edge e Firefox e 1024 px sem rolagem horizontal | à mão |
| Contraste e acessibilidade | Lighthouse e a conta de NFR4.1 |
| Política de conteúdo no navegador | à mão, com `npm run build` e `npx vite preview --port 5173 --strictPort` |
