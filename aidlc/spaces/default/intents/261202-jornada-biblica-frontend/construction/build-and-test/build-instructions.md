# Instruções de Construção

Valem para o projeto inteiro. Base: `code-summary.md` e `code-generation-plan.md` das quatro partes (u1-conta, u2-biblia, u3-quiz, u4-extras); os comandos de teste por parte estão em cada `unit-test-instructions.md`.

## Pré-requisitos

- Node.js 24 e npm 11.
- Terminal aberto em `C:\...`, com a letra do disco maiúscula. Com `c:\`, o Vitest falha com "failed to find the runner".
- Rede, para instalar e para a auditoria de dependências.

## Instalar

```
npm ci
```

Instala exatamente o que está em `package-lock.json`.

## Configurar

| Situação | O que fazer |
|---|---|
| Desenvolvimento | copiar `.env.example` para `.env.local`. Sem `VITE_API_URL`, o site usa `http://localhost:3000` |
| Publicação | definir `VITE_API_URL` com endereço `https://`. O valor vai para o pacote do site: nunca coloque segredo nele |
| Gancho de pré-envio | `git config core.hooksPath .githooks` (já ativo neste repositório) |

A API precisa liberar no CORS a origem `http://localhost:5173` e, depois, a do site publicado, com os cabeçalhos `Authorization` e `Content-Type`.

## Construir

| Para quê | Comando |
|---|---|
| Tudo de uma vez (o mesmo do gancho) | `npm run verify` |
| Só a construção local | `npm run build` |
| Publicação | `npm run build:publish`, com `VITE_API_URL` definida |
| Desenvolvimento | `npm run dev` (`http://localhost:5173`) |

## Conferir a construção

1. `npm run check:build`: nenhuma referência externa em `dist/`, e a política de conteúdo com a origem da API.
2. `npx vite preview --port 5173 --strictPort`: abre o resultado da construção no navegador.

Não há infraestrutura como código; `vercel.json` é a única configuração de hospedagem.

## Problemas comuns

| Sintoma | Causa e saída |
|---|---|
| "failed to find the runner" | letra do disco minúscula: abra o terminal em `C:\...` |
| "VITE_API_URL não foi definida" ou "precisa começar com https://" | a construção de publicação exige a variável com `https://` |
| "Não foi possível falar com o servidor." | API desligada ou CORS não liberado |
| O `verify` para na auditoria | sem rede, ou vulnerabilidade alta ou crítica |
| O `verify` para no Prettier | `npm run format` e rode de novo |
