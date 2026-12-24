# Instruções de Teste — u4-extras

Postura: test-after, estratégia Standard (5 a 8 testes por componente, mais integração), piso de 80% de linhas. Comandos rodam da raiz do projeto, num terminal aberto em `C:\...` com a letra do disco maiúscula (com `c:\` o Vitest falha com "failed to find the runner"). Nada a instalar ou configurar.

## Ferramentas

Vitest (`jsdom`), Testing Library (busca por papel e nome) e MSW, como nas partes anteriores.

## Comando de testes desta parte

```
npx vitest run src/bible src/account src/app src/shared
```

Roda os testes novos e os das partes que esta altera. Já é executável antes de escrever qualquer teste novo.

## Cobertura

```
npx vitest run src build --coverage
```

Meta: pelo menos 80% de linhas no projeto inteiro (NFR7.2), sem reduzir o piso.

## Comando único de verificação

`npm run verify`. A auditoria precisa de rede.

## Simulação da API (MSW)

- Versículo de exemplo como resposta padrão em `src/test/server.js`; `/users/me` padrão já existe.
- Cada teste troca por `server.use(...)`: 500, corpo nulo ou fora do formato, 401, 400 "erro no token", resposta que nunca chega e resposta atrasada.
- Os tempos usam o relógio simulado.

## Dados de teste

Versículo e perfil fictícios, um deles com marcação (`<b>x</b>`). O armazenamento é limpo entre os testes.

## O que os testes automáticos não cobrem

API de verdade (CORS), três navegadores, 1024 px, contraste no Lighthouse e política de conteúdo no navegador: à mão.
