# Catálogo de Componentes — Front-end da Jornada Bíblica

Base: `requirements`, `stories`, `team-practices` e `domain-design-questions.md` (organização por área). Os dois últimos componentes são mudanças no repositório da API.

```yaml
components:
  - name: AppShell
    summary: Rotas, menu, página inicial e proteção de telas que exigem conta
    behaviour: >
      Mostra o menu conforme haja ou não sessão. Abre a página inicial depois do login.
      Redireciona para Entrar quem abre tela protegida sem sessão e volta à tela
      de origem depois do login. Quando a sessão termina por expiração, leva a Entrar com aviso.
    responsibilities:
      - Navegação e rotas
      - Página inicial
      - Guarda das telas protegidas
    depends_on:
      - component: AccountArea
        interaction: exibe as telas de cadastro, login e perfil
        style: sync
      - component: BibleArea
        interaction: exibe a leitura e o versículo da página inicial
        style: sync
      - component: QuizArea
        interaction: exibe o quiz e o resultado
        style: sync
      - component: SessionStore
        interaction: sabe se há sessão e reage ao fim dela
        style: sync
      - component: SharedUi
        interaction: usa os avisos e estados comuns
        style: sync
    dependents: []
    entities: []
  - name: AccountArea
    summary: Cadastro, login, saída e perfil
    behaviour: >
      Valida campos antes de enviar. Depois do cadastro leva a Entrar com o e-mail preenchido.
      Login errado mostra uma única mensagem para e-mail ou senha. Nunca guarda nem registra a senha.
    responsibilities:
      - Formulários de conta
      - Perfil do usuário
    depends_on:
      - component: ApiClient
        interaction: cadastro, login e dados do perfil
        style: sync
      - component: SessionStore
        interaction: inicia e encerra a sessão
        style: sync
      - component: SharedUi
        interaction: campos e estados comuns
        style: sync
    dependents:
      - component: AppShell
        interaction: exibe as telas de conta
    entities:
      - name: UserProfile
        identifier: email
        attributes: [name, email, score]
  - name: BibleArea
    summary: Leitura de livros, capítulos e versículos, e versículo do dia
    behaviour: >
      Funciona sem sessão. Ordena livros na ordem tradicional e capítulos e versículos por número.
      Desativa anterior e próximo nas pontas do livro.
    responsibilities:
      - Escolha de livro e capítulo
      - Exibição do texto
    depends_on:
      - component: ApiClient
        interaction: busca livros, capítulos, versículos e versículo do dia
        style: sync
      - component: SharedUi
        interaction: estados de carregando, vazio e erro
        style: sync
    dependents:
      - component: AppShell
        interaction: exibe a leitura
    entities:
      - name: Passage
        identifier: book + chapter
        attributes: [book, chapter, verses]
  - name: QuizArea
    summary: Rodada de perguntas, resposta, resultado e pontuação
    behaviour: >
      Rodada de até 3 perguntas, uma por vez. Envia uma única resposta por pergunta.
      Mostra a certa só depois de responder. Pergunta já respondida sai da contagem.
      Em falha de envio mantém a escolha. A rodada vive só na memória da tela.
    responsibilities:
      - Estado da rodada
      - Resultado e pontuação
    depends_on:
      - component: ApiClient
        interaction: pede perguntas, envia respostas e lê a pontuação
        style: sync
      - component: SharedUi
        interaction: estados e avisos
        style: sync
    dependents:
      - component: AppShell
        interaction: exibe o quiz
    entities:
      - name: QuizRound
        identifier: roundId
        attributes: [roundId, questions, currentIndex, results]
        references:
          - entity: Question
            owned_by: ApiQuizService
            relationship: cada rodada mostra algumas perguntas da API
  - name: SessionStore
    summary: Guarda o token de acesso no navegador
    behaviour: >
      Guarda só o token. Mantém a sessão entre visitas até a API recusá-la ou a pessoa sair.
      Avisa quem escuta quando a sessão começa ou termina.
    responsibilities:
      - Ciclo de vida da sessão
    depends_on: []
    dependents:
      - component: AppShell
        interaction: consulta e escuta a sessão
      - component: AccountArea
        interaction: inicia e encerra
      - component: ApiClient
        interaction: lê o token e encerra quando ele é recusado
    external_dependencies:
      - name: Armazenamento local do navegador
        kind: other
        purpose: manter o token entre visitas
    entities:
      - name: Session
        identifier: token
        attributes: [token]
  - name: ApiClient
    summary: Única porta de saída para a API
    behaviour: >
      Usa o endereço vindo de variável de ambiente e só envia o token a ele.
      Aplica os limites de carregando, demora e falha. Classifica as recusas
      (sessão expirada, já respondida, e-mail repetido, credenciais, outras).
    responsibilities:
      - Chamadas HTTP e tratamento de erros
    depends_on:
      - component: SessionStore
        interaction: token e fim de sessão
        style: sync
      - component: ApiAccessPolicy
        interaction: o navegador só completa a chamada se a origem for permitida
        style: sync
      - component: ApiQuizService
        interaction: perguntas e respostas
        style: sync
    dependents:
      - component: AccountArea
        interaction: chamadas de conta
      - component: BibleArea
        interaction: chamadas de leitura
      - component: QuizArea
        interaction: chamadas do quiz
    external_dependencies:
      - name: API Jornada Bíblica (rotas de conta e Bíblia já existentes)
        kind: third-party-api
        purpose: dados de conta e texto bíblico
    entities: []
  - name: SharedUi
    summary: Campos, avisos e o bloco de carregando, vazio e erro
    behaviour: >
      Carregando em até 1 s, aviso de demora após 5 s, erro com tentar de novo após 60 s.
      Textos vindos da API são mostrados como texto.
    responsibilities:
      - Componentes visuais reutilizados
    depends_on: []
    dependents:
      - component: AppShell
        interaction: avisos e estados
      - component: AccountArea
        interaction: campos e estados
      - component: BibleArea
        interaction: estados
      - component: QuizArea
        interaction: estados e avisos
    entities: []
  - name: ApiAccessPolicy
    summary: Configuração de CORS na API
    behaviour: >
      Permite apenas as origens configuradas (local e publicada). Recusa as demais.
    responsibilities:
      - Lista de origens permitidas
    depends_on: []
    dependents:
      - component: ApiClient
        interaction: chamadas pelo navegador
    entities: []
  - name: ApiQuizService
    summary: Rotas do quiz na API, ajustadas
    behaviour: >
      Sorteia até 3 perguntas ainda não respondidas pela pessoa, sem a alternativa certa.
      Ao registrar a resposta, devolve se acertou e qual era a certa.
      Aceita uma resposta por pessoa e pergunta.
    responsibilities:
      - Sorteio de perguntas
      - Registro de respostas
    depends_on: []
    dependents:
      - component: ApiClient
        interaction: perguntas e respostas
    external_dependencies:
      - name: MongoDB
        kind: database
        purpose: perguntas, respostas e pontuação
    entities:
      - name: Question
        identifier: questionId
        attributes: [questionId, question, answers, correctAnswer, level, book, chapter, verseStart]
      - name: AnswerRecord
        identifier: userId + questionId
        attributes: [userId, questionId, isCorrect]
        references:
          - entity: Question
            owned_by: ApiQuizService
            relationship: cada registro é a resposta de uma pessoa a uma pergunta
```

## Diagrama

```mermaid
graph TD
  AppShell -->|telas de conta| AccountArea
  AppShell -->|leitura| BibleArea
  AppShell -->|quiz| QuizArea
  AppShell -->|sessão| SessionStore
  AppShell -->|estados| SharedUi
  AccountArea -->|chamadas| ApiClient
  AccountArea -->|inicia e encerra| SessionStore
  AccountArea -->|campos| SharedUi
  BibleArea -->|chamadas| ApiClient
  BibleArea -->|estados| SharedUi
  QuizArea -->|chamadas| ApiClient
  QuizArea -->|estados| SharedUi
  ApiClient -->|token| SessionStore
  ApiClient -->|origem permitida| ApiAccessPolicy
  ApiClient -->|perguntas e respostas| ApiQuizService
```

<!-- Text fallback: AppShell usa as três áreas, SessionStore e SharedUi. As áreas usam ApiClient e SharedUi. ApiClient usa SessionStore e fala com a API, onde ficam ApiAccessPolicy e ApiQuizService. Não há ciclos. -->

## Resumo dos componentes

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| AppShell | Rotas, menu, página inicial | AccountArea, BibleArea, QuizArea, SessionStore, SharedUi | nenhum | nenhuma |
| AccountArea | Cadastro, login, perfil | ApiClient, SessionStore, SharedUi | AppShell | UserProfile |
| BibleArea | Leitura | ApiClient, SharedUi | AppShell | Passage |
| QuizArea | Quiz | ApiClient, SharedUi | AppShell | QuizRound |
| SessionStore | Sessão | nenhum | AppShell, AccountArea, ApiClient | Session |
| ApiClient | Porta para a API | SessionStore, ApiAccessPolicy, ApiQuizService | AccountArea, BibleArea, QuizArea | nenhuma |
| SharedUi | Visuais comuns | nenhum | AppShell e as três áreas | nenhuma |
| ApiAccessPolicy | CORS | nenhum | ApiClient | nenhuma |
| ApiQuizService | Quiz na API | nenhum | ApiClient | Question, AnswerRecord |

## Dono das entidades

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| UserProfile | AccountArea | email | name, email, score | nenhuma |
| Passage | BibleArea | book + chapter | book, chapter, verses | nenhuma |
| QuizRound | QuizArea | roundId | roundId, questions, currentIndex, results | Question |
| Session | SessionStore | token | token | nenhuma |
| Question | ApiQuizService | questionId | questionId, question, answers, correctAnswer, level, book, chapter, verseStart | nenhuma |
| AnswerRecord | ApiQuizService | userId + questionId | userId, questionId, isCorrect | Question |

## Dependências externas

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| ApiClient | API Jornada Bíblica | third-party-api | conta e Bíblia |
| SessionStore | Armazenamento local do navegador | other | manter o token |
| ApiQuizService | MongoDB | database | perguntas, respostas, pontuação |

## Justificativa

| Componente | Por que é separado |
|---|---|
| AppShell | Muda quando a navegação muda, não quando uma área muda |
| AccountArea, BibleArea, QuizArea | Cada uma tem histórias, dados e ritmo de mudança próprios |
| SessionStore | Único dono do token, o dado mais sensível do front-end |
| ApiClient | Concentra endereço, token, limites de tempo e recusas |
| SharedUi | Evita repetir carregando e erro em cada área |
| ApiAccessPolicy, ApiQuizService | Vivem em outro repositório e outro ciclo de publicação |

Alternativas rejeitadas: ver `decisions.md`, ADR-001.
