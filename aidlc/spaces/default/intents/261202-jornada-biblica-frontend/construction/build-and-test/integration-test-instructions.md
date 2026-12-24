# Instruções de Testes de Integração

Estratégia Standard: limites principais e o encontro entre as partes. Base: `unit-test-instructions.md`, `code-generation-plan.md` e `code-summary.md` de u1-conta, u2-biblia, u3-quiz e u4-extras.

## Ferramentas

Vitest com `jsdom`, Testing Library e MSW (API simulada), já configurados em `vite.config.js` e `src/test/`. Nada a instalar além de `npm ci`.

## Testes automáticos entre partes

| Encontro | Arquivo |
|---|---|
| Casca, conta e sessão: cadastro, entrada, saída, token recusado | `src/app/flows.integration.test.jsx` |
| Casca e Bíblia: rota com curinga, três colunas, respostas atrasadas | `src/bible/BibleArea.test.jsx`, `src/app/AppShell.test.jsx` |
| Sessão e quiz: login exigido, rodada, token recusado nas três chamadas | `src/quiz/quiz.integration.test.jsx` |
| Página inicial, perfil e sessão | `src/app/extras.integration.test.jsx` |

Só os arquivos de integração:

```
npx vitest run integration src/bible/BibleArea.test.jsx src/app/AppShell.test.jsx
```

Projeto inteiro, com o piso de 80% de linhas:

```
npx vitest run src build --coverage
```

O piso vale para o projeto inteiro; um comando parcial não o mede.

## Dados e ambiente

- Respostas padrão da API em `src/test/server.js`; cada teste troca a que precisa com `server.use(...)`.
- O armazenamento do navegador é limpo entre os testes; os tempos de 1 s, 5 s e 60 s usam relógio simulado.
- Só dados fictícios.

## À mão, com a API real

O `jsdom` não aplica CORS, política de conteúdo nem layout. Com a API local ligada e o CORS liberado, rode `npm run build` e `npx vite preview --port 5173 --strictPort`, abra `http://localhost:5173` e confira:

1. Criar conta, entrar e sair (AC1.1.5).
2. Na Bíblia: ordem tradicional dos livros (AC2.1.1), um capítulo, "Próximo capítulo", recarregar a página.
3. No quiz: a alternativa certa aparece depois da resposta (FR7.2) e só vêm perguntas não respondidas (FR7.3, AC3.3.1).
4. No perfil: nome, e-mail e pontuação.
5. Console sem erro e sem violação da política de conteúdo.
6. O mesmo percurso em Chrome, Edge e Firefox (NFR2.1), e só com o teclado (NFR4.2).
7. Lighthouse, categoria Acessibilidade, em cada tela (NFR4.1, NFR4.3). O Lighthouse só vê a tela como ela abre: confira também o contraste das telas com erro e aviso, por exemplo enviando "Criar conta" em branco.
