# Contratos — Front-end da Jornada Bíblica

Base: `unit-of-work`, `unit-of-work-dependency`, `components`, `requirements` e `contract-design-questions.md`. Os formatos "já existentes" foram lidos do código da API; os marcados como "novo" entram na tarefa à parte no repositório dela.

## Tabela de contratos

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| 1 | API Jornada Bíblica (externa), conta | u1-conta, u4-extras | REST/JSON | repositório da API |
| 2 | API Jornada Bíblica (externa), Bíblia | u2-biblia, u4-extras | REST/JSON | repositório da API |
| 3 | API Jornada Bíblica (externa), quiz | u3-quiz | REST/JSON | repositório da API |
| 4 | u1-conta | u2-biblia, u3-quiz, u4-extras | módulos compartilhados na mesma aplicação | u1-conta |

## Regras comuns aos contratos 1 a 3

- Endereço base vindo de variável de ambiente.
- Autenticação: cabeçalho `Authorization: Bearer <token>`.
- CORS (novo): aceitar só as origens local e publicada do front-end, com os cabeçalhos `Authorization` e `Content-Type`.
- 401 (novo): token ausente, inválido ou expirado.
- O cliente espera no máximo 60 s; não repete sozinho nenhuma chamada que grave dados.

## Contrato 1: conta

```yaml
openapi: 3.0.3
info: { title: Conta, version: "1" }
paths:
  /register:
    post:
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [name, email, password]
              properties:
                name: { type: string }
                email: { type: string }
                password: { type: string }
      responses:
        "201":
          description: "novo: devolve só name e email, nunca a senha"
          content:
            application/json:
              schema:
                type: object
                properties:
                  name: { type: string }
                  email: { type: string }
        "400": { description: 'e-mail já cadastrado, corpo {"erro": "usuario ja existe"}' }
        "500": { description: "novo: falha inesperada passa a ter resposta" }
  /login:
    post:
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string }
                password: { type: string }
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  token: { type: string }
        "404": { description: usuário não encontrado }
        "400": { description: senha incorreta }
  /users/me:
    get:
      security: [{ bearer: [] }]
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  name: { type: string }
                  email: { type: string }
                  score: { type: integer }
        "401": { description: "novo: token ausente, inválido ou expirado" }
components:
  securitySchemes:
    bearer: { type: http, scheme: bearer }
```

## Contrato 2: Bíblia (já existente, sem login)

```yaml
openapi: 3.0.3
info: { title: Bíblia, version: "1" }
paths:
  /bible/books:
    get:
      responses:
        "200":
          content:
            application/json:
              schema: { type: array, items: { type: string } }
  /bible/chapters:
    get:
      parameters: [{ name: book, in: query, required: true, schema: { type: string } }]
      responses:
        "200":
          content:
            application/json:
              schema: { type: array, items: { type: integer } }
  /bible/verses:
    get:
      parameters:
        - { name: book, in: query, required: true, schema: { type: string } }
        - { name: chapter, in: query, required: true, schema: { type: integer } }
      responses:
        "200":
          content:
            application/json:
              schema: { type: array, items: { $ref: "#/components/schemas/Verse" } }
  /bible/verseday:
    get:
      responses:
        "200":
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Verse" }
components:
  schemas:
    Verse:
      type: object
      properties:
        book: { type: string }
        chapter: { type: integer }
        versiculo: { type: integer }
        texto: { type: string }
```

Livro ou capítulo inexistente devolve lista vazia, que a tela trata como estado vazio.

## Contrato 3: quiz

```yaml
openapi: 3.0.3
info: { title: Quiz, version: "1" }
paths:
  /questions:
    get:
      security: [{ bearer: [] }]
      responses:
        "200":
          description: "novo: de 0 a 3 perguntas ainda não respondidas pela pessoa, sem a alternativa certa"
          content:
            application/json:
              schema:
                type: array
                maxItems: 3
                items:
                  type: object
                  properties:
                    _id: { type: string }
                    question: { type: string }
                    answers: { type: array, items: { type: string } }
                    book: { type: string }
                    chapter: { type: integer }
                    verseStart: { type: integer }
                    level: { type: integer }
        "401": { description: token ausente, inválido ou expirado }
  /questions/answer:
    post:
      security: [{ bearer: [] }]
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [questionid, answer]
              properties:
                questionid: { type: string }
                answer: { type: integer, description: posição da alternativa, começando em 0 }
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  iscorrect: { type: boolean }
                  correctAnswer: { type: integer, description: "novo: posição da alternativa certa" }
        "400": { description: 'já respondida {"erro": "você já respondeu essa pergunta"} ou pergunta inexistente' }
        "401": { description: token ausente, inválido ou expirado }
components:
  securitySchemes:
    bearer: { type: http, scheme: bearer }
```

## Contrato 4: base compartilhada de u1-conta

```yaml
shared-schema:
  ApiClient:
    request: "método, caminho, corpo opcional, precisa de login"
    result:
      ok: "dados"
      error:
        kind: [session-expired, already-answered, email-in-use, bad-credentials, unavailable, unexpected]
  SessionStore:
    state: [signed-out, signed-in]
    end_reason: [logout, rejected-token]
  SharedUi:
    request_state: [loading, slow, error, empty, ready]
  AppShell:
    extension_points:
      routes: "cada área registra suas rotas; telas protegidas marcadas como tal"
      menu: "item com rótulo, rota e se exige login"
      home: "lugar reservado para o cartão do versículo"
```

## Donos e mudanças

- Os contratos 1 a 3 pertencem à API. Como só este front-end a usa, ela pode mudar; mudanças são feitas primeiro na API e depois no front-end.
- O front-end ignora campos que não conhece, então acréscimos são seguros.
- O contrato 4 pertence a `u1-conta`; mudar um formato exige ajustar quem usa na mesma entrega.

## Questões em aberto

| Contract | Question | Blocks |
|---|---|---|
| 1, 3 | Quanto tempo vale o token (configuração da API não conhecida) | nenhuma parte |
| 1 | Como a API alterada é publicada | teste de u1-conta contra a API publicada |
| 1 a 3 | Endereço publicado do front-end, necessário para o CORS | teste de u1-conta contra a API publicada |
