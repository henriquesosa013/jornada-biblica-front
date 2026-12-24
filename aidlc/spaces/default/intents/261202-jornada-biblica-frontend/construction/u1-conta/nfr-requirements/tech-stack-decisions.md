# Decisões de Tecnologia — u1-conta (valem para todo o projeto)

Base: `nfr-requirements-questions.md` (Q1, Q2), `team-practices`, `decisions` (ADR-001), `requirements` (NFR6, NFR7) e `functional-spec`. O computador tem Node.js 24 e npm 11.

## Escolhas

| Tema | Decisão | Origem |
|---|---|---|
| Telas | React, com o Vite para rodar no computador (localhost) e gerar os arquivos | Q1 |
| Linguagem | JavaScript | Q2 |
| Rotas | React Router | derivada de Q1 |
| Componentes visuais | Bootstrap, usado com React Bootstrap; tema azul próprio sobre as variáveis do Bootstrap | `design-system-mapping` |
| Chamadas à API | `fetch` do navegador, com cancelamento por tempo, dentro do ApiClient | ADR-002 |
| Endereço da API | variável de ambiente `VITE_API_URL` (um arquivo local para desenvolvimento, nunca versionado, e um modelo de exemplo versionado) | NFR6.1 |
| Testes | Vitest com Testing Library; respostas simuladas da API com MSW | `team-practices`, NFR7.1 |
| Cobertura | cobertura de linhas por V8 do Vitest, piso de 80% | NFR7.2 |
| Estilo | ESLint e Prettier, rodados antes de integrar | `team-practices`, NFR7.3 |
| Gerenciador de pacotes | npm, com arquivo de travamento versionado | NFR5.8 |
| Organização do código | uma pasta por área (conta, Bíblia, quiz) e uma base compartilhada | ADR-001 |

As versões são as estáveis na hora de criar o projeto, fixadas pelo arquivo de travamento.

## Requisitos detalhados

| ID | Requisito | Como verificar |
|---|---|---|
| NFR6.1 | O endereço da API vem da variável `VITE_API_URL`; se faltar na construção de produção, a construção falha com mensagem clara | Teste da leitura da configuração |
| NFR6.2 | Existe um arquivo de exemplo da configuração versionado, e o arquivo real fica fora do versionamento | Arquivo de exemplo presente; arquivo real ignorado pelo git |
| NFR7.1 | Cada fluxo da parte tem teste automático com a API simulada | Relatório de testes |
| NFR7.2 | Cobertura de linhas de pelo menos 80%; abaixo disso o comando de teste falha | Relatório de cobertura com piso configurado |
| NFR7.3 | A verificação de estilo roda antes de integrar e uma falha bloqueia | Comando de verificação falha com um erro de estilo proposital em teste do processo |
| NFR7.4 | Um comando único (`verify`) roda estilo, testes com cobertura e a construção do site | O comando existe e passa |

## Alternativas consideradas

| Decisão | Alternativas rejeitadas | Motivo |
|---|---|---|
| Telas | Vue com Vite; JavaScript puro com Vite | React tem mais exemplos para quem aprende (Q1); as outras exigem montar mais por conta própria ou têm menos material |
| Linguagem | TypeScript | JavaScript não acrescenta nada novo para aprender (Q2); pode virar TypeScript depois, aos poucos |
| Componentes | estilos próprios do zero | A biblioteca pronta reduz o estilo a escrever (`refined-mockups-questions`, Q1) |
| Testes | Jest | O Vitest usa a mesma configuração do Vite e dispensa configuração extra |
| Respostas simuladas | simular o `fetch` à mão em cada teste | O MSW simula a API uma vez e serve a todos os testes |

## Pontos em aberto

- Comando de teste real para o ponto de verificação de ponta a ponta (a ser proposto na geração de código, depois que o projeto existir).
- Serviço de hospedagem e pipeline de integração: etapas Infrastructure Design e CI Pipeline.
