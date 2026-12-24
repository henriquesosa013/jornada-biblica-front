# Instruções de Teste — u2-biblia

Postura: test-after (cada camada é implementada e depois testada), estratégia Standard (5 a 8 testes por componente, mais integração dos fluxos principais), piso de 80% de linhas. Comandos rodam a partir da raiz do projeto, em um terminal PowerShell ou Git Bash aberto na pasta do projeto, no computador com Node.js 24 e npm 11. Esta parte usa o executor de testes que a u1-conta já configurou: não há nada a instalar nem a configurar.

## Ferramentas

| Ferramenta | Uso |
|---|---|
| Vitest (ambiente `jsdom`) | executor dos testes |
| Testing Library (`@testing-library/react`, `user-event`, `jest-dom`) | renderizar a área e agir como a pessoa; colunas, botões e cabeçalho buscados por papel e nome |
| MSW | simula as três rotas da Bíblia (livros, capítulos, versículos), erros, lentidão e respostas fora do formato; respostas padrão em `src/test/server.js`, trocadas por teste com `server.use(...)` |

## Comando de testes desta parte

Os testes novos ficam em `src/bible/` e os da casca alterados em `src/app/`. Comando que roda só eles, sem cobertura:

```
npx vitest run src/bible src/app
```

O comando já é executável antes de escrever qualquer teste novo (o executor existe), e roda os testes da u1-conta que moram em `src/app/` junto com os da Bíblia: isso é de propósito, porque a parte altera a casca e precisa provar que ela continua passando.

## Cobertura

Comando à parte, porque o piso de cobertura pode fazer o comando falhar:

```
npx vitest run src build --coverage
```

- Meta: pelo menos 80% de linhas (NFR7.2), do projeto inteiro. O piso está na configuração do Vitest e não será reduzido para fazer um passo passar.
- Rodar só `src/bible` com cobertura pode reprovar o piso sem que nenhum teste falhe, porque o piso mede o projeto todo; por isso o comando de cobertura roda `src build`. A etapa Build and Test repete essa conta com todas as partes.

## Comando único de verificação

`npm run verify` (já existente) encadeia estilo, testes com cobertura, construção local, verificação da construção e auditoria de dependências. É o que o gancho de pré-envio roda. A auditoria precisa de rede; sem rede o passo falha e avisa.

## Simulação da API (MSW)

- Respostas padrão da Bíblia em `src/test/server.js` (poucos livros, um livro com capítulos fora de ordem, um capítulo com versículos fora de ordem), exportadas para os testes.
- Casos que cada teste troca por `server.use(...)`: lista vazia, status 500, corpo que não é lista, item fora do formato, resposta que nunca chega (para o erro aos 60 s) e resposta atrasada (para o aviso de 1 s e de 5 s).
- Os tempos (1 s, 5 s, 60 s) são testados com o relógio simulado do Vitest (`vi.useFakeTimers`), sem esperar de verdade.
- Cada teste que depende do ApiClient monta o seu, com o endereço de teste da u1-conta (`API` em `src/test/server.js`).

## Dados de teste

- Nomes de livro fictícios e reais ("Gênesis", "1 Samuel", "Salmos"), e um nome com `&`, `/`, `%` e marcação (`<b>x</b>`); um capítulo gerado com 176 versículos.
- O armazenamento local e o histórico do roteador são limpos entre os testes; o roteador dos testes é o de memória (`MemoryRouter`) da u1-conta.

## O que os testes automáticos não cobrem

| Item | Como é verificado |
|---|---|
| As três rotas de verdade (CORS e contrato 2) e a ordem tradicional dos livros (AC2.1.1, Q2) | ponto de verificação de ponta a ponta, à mão, com a API local ligada e o CORS liberado |
| Chrome, Edge e Firefox (NFR2.1) e largura de 1024 px sem rolagem horizontal (NFR3.1) | à mão, no ponto de verificação |
| Contraste e acessibilidade (NFR4.1), incluindo a conta dos botões desativados | Lighthouse (categoria Acessibilidade), à mão, mais a conta do `performance-design` |
| Política de conteúdo no navegador | à mão, contra o resultado da construção ou o site publicado, nunca contra `npm run dev` (`monitoring-design.md`) |
