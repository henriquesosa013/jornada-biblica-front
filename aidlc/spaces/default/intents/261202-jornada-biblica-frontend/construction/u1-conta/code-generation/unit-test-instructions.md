# Instruções de Teste — u1-conta

Postura: test-after (cada camada é implementada e depois testada), estratégia Standard (5 a 8 testes por componente, mais integração dos fluxos principais), piso de 80% de linhas. Comandos rodam a partir da raiz do projeto, no computador com Node.js 24 e npm 11.

## Ferramentas

| Ferramenta | Uso |
|---|---|
| Vitest (ambiente `jsdom`) | executor dos testes |
| Testing Library (`@testing-library/react`, `user-event`, `jest-dom`) | renderizar telas e agir como a pessoa; os campos são buscados pelo rótulo |
| MSW | simula a API (cadastro, entrada, token recusado, lentidão, falha) uma vez para todos os testes |
| `@vitest/coverage-v8` | cobertura de linhas |

## Comando de testes desta parte

Pré-requisito: `npm install` já rodado (cria `node_modules` e `package-lock.json`). Depois que o projeto existe, o comando abaixo roda só os testes desta parte, sem cobertura:

```
npx vitest run src build
```

Todos os testes da parte vivem em `src/` e `build/`, ao lado do código que testam (`*.test.js` e `*.test.jsx`).

Antes de o projeto existir (passo 1 do plano), o comando ainda não é executável. O passo 2 do plano o confirma com um teste de fumaça do executor (`src/shared/smoke.test.js`), que é removido assim que os testes reais do passo 5 existem.

## Cobertura

Comando à parte, porque o piso de cobertura pode fazer o comando falhar:

```
npx vitest run src build --coverage
```

- Meta: pelo menos 80% de linhas (NFR7.2). O piso está na configuração do Vitest e não será reduzido para fazer um passo passar.
- O piso vale para o projeto inteiro. Nesta parte, como `src/` ainda só tem u1-conta, o comando acima já mede o conjunto. Quando u2-biblia, u3-quiz e u4-extras existirem, quem confere o piso do projeto todo é a etapa Build and Test, rodando todos os testes juntos; rodar só uma parte pode reprovar o piso sem que nenhum teste falhe, e isso não conta como teste que falhou.

## Comando único de verificação

`npm run verify` encadeia: estilo (ESLint e Prettier), testes com cobertura, construção local, a verificação do que foi construído (`check:build`) e a auditoria de dependências. É o que o gancho de pré-envio roda a cada `git push`. A auditoria precisa de rede; sem rede o passo falha e avisa.

## Simulação da API (MSW)

- Um servidor MSW é criado no arquivo de preparação do Vitest e ligado a todos os testes; cada teste pode trocar a resposta de uma rota (`server.use(...)`).
- Respostas simuladas seguem a tabela de resultados do `functional-spec.md`: `POST /register` 201 e 400 "usuario ja existe"; `POST /login` 200 com `token`, 404 e 400; rota protegida 401 e 400 com `mensagem` "erro no token"; 5xx; resposta que nunca chega (para os tempos).
- Tempos (1 s, 5 s, 60 s) são testados com o relógio simulado do Vitest (`vi.useFakeTimers`), sem esperar de verdade.

## Dados de teste

- E-mails e senhas fictícios, definidos dentro de cada teste.
- O armazenamento local é limpo entre os testes; um teste simula o armazenamento recusando a gravação.

## O que os testes automáticos não cobrem

| Item | Como é verificado |
|---|---|
| O navegador chama a API de verdade (CORS, AC1.1.5) | ponto de verificação de ponta a ponta, à mão, com a API local ligada e o CORS liberado |
| Chrome, Edge e Firefox (NFR2.1) e largura de 1024 px (NFR3.1) | à mão, no ponto de verificação |
| Contraste e acessibilidade por tela (NFR4.1) | Lighthouse (categoria Acessibilidade), à mão |
| Política de conteúdo no navegador | à mão, conferindo o console depois da publicação (`monitoring-design.md`) |
