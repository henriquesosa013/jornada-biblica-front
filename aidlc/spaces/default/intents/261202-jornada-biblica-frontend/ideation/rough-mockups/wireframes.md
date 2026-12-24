# Wireframes — Front-end da Jornada Bíblica

Rascunhos de baixa fidelidade, feitos para computador (Q2), com visual sóbrio e simples (Q3) e acessibilidade no nível básico recomendado (Q6). Base: `intent-statement`, `scope-document` e `intent-backlog`. Os rótulos são provisórios; a interface em português é uma hipótese, já que o pedido e a API estão em português.

## Estrutura de telas

| ID | Tela | Item do backlog | Prioridade |
|---|---|---|---|
| T1 | Página de apresentação | BL-1 | Must Have |
| T2 | Criar conta | BL-1 | Must Have |
| T3 | Entrar | BL-1 | Must Have |
| T4a / T4b | Área logada: duas opções de navegação | BL-1 a BL-3 | Must Have |
| T5 | Ler a Bíblia: livros, capítulos e versículos | BL-2 | Must Have |
| T6 | Quiz: uma pergunta por vez | BL-3 | Must Have |
| T7 | Quiz: resultado da rodada e pontuação | BL-3 | Must Have |
| T8 | Versículo do dia | BL-4 | Could Have |
| T9 | Perfil | BL-5 | Could Have |

A navegação depois de entrar tem duas opções para você comparar (Q5): T4a com menu sempre visível e T4b com cartões grandes.

## T1. Página de apresentação (Q4)

```
+--------------------------------------------------------+
| Jornada Bíblica                 [Entrar] [Criar conta] |
+--------------------------------------------------------+
|                                                        |
|   Título: Jornada Bíblica                              |
|   Frase curta que apresenta o jogo                     |
|                                                        |
|   [ Começar agora ]                                    |
|                                                        |
|   - Leia a Bíblia                                      |
|   - Teste o que você sabe no quiz                      |
|                                                        |
+--------------------------------------------------------+
| Rodapé: informações do projeto                         |
+--------------------------------------------------------+
```

- Acessibilidade: título principal como h1, regiões header, main e footer; a entrada pelo teclado começa em "Entrar".
- Estados: carregando não se aplica (conteúdo fixo); erro de rede não se aplica.

## T2. Criar conta

```
+--------------------------------------------------------+
| Jornada Bíblica                                [Entrar]|
+--------------------------------------------------------+
|                                                        |
|   Criar conta                                          |
|                                                        |
|   Nome:   [__________________________]                 |
|   E-mail: [__________________________]                 |
|   Senha:  [__________________________]                 |
|                                                        |
|   [ Criar conta ]                                      |
|   Já tem conta? Entrar                                 |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Criar conta", regiões header e main, rótulos visíveis acima ou ao lado de cada campo; a entrada pelo teclado começa no primeiro campo.
- Estados: enviando (botão indica progresso); erro por campo, em texto, com a correção sugerida; erro geral de conexão em linguagem simples; conta criada leva à tela Entrar ou à área logada.
- Os campos exatos do cadastro dependem da API e são uma hipótese a confirmar nas próximas etapas.

## T3. Entrar

```
+--------------------------------------------------------+
| Jornada Bíblica                         [Criar conta]  |
+--------------------------------------------------------+
|                                                        |
|   Entrar                                               |
|                                                        |
|   E-mail: [__________________________]                 |
|   Senha:  [__________________________]                 |
|                                                        |
|   [ Entrar ]                                           |
|   Ainda não tem conta? Criar conta                     |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Entrar", regiões header e main, a entrada pelo teclado começa no campo de e-mail.
- Estados: enviando; erro de e-mail ou senha incorretos em texto claro; API indisponível ou lenta com mensagem como "A conexão está demorando. Tente de novo em instantes.".

## T4a. Área logada, opção A: menu sempre visível (Q5)

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
|                                                        |
|   Olá, [nome]                                          |
|                                                        |
|   Escolha o que fazer:                                 |
|   - Ler a Bíblia                                       |
|   - Jogar o quiz                                       |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Olá, [nome]", regiões header com nav, e main; a entrada pelo teclado começa no primeiro item do menu. "Perfil" só aparece quando o item Could Have entrar.

## T4b. Área logada, opção B: cartões grandes (Q5)

```
+--------------------------------------------------------+
| Jornada Bíblica                                [Sair]  |
+--------------------------------------------------------+
|                                                        |
|   Olá, [nome]                                          |
|                                                        |
|   +--------------------+   +--------------------+      |
|   |  Ler a Bíblia      |   |  Jogar o quiz      |      |
|   |  Livros e versos   |   |  Teste o que sabe  |      |
|   +--------------------+   +--------------------+      |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Olá, [nome]", cada cartão é um link com nome claro, regiões header e main; a entrada pelo teclado começa no primeiro cartão.

## T5. Ler a Bíblia

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
| Bíblia > Gênesis > Capítulo 1                          |
|                                                        |
|  Livros          Capítulos       Versículos            |
|  ------          ---------       ----------            |
|  > Gênesis       > 1             1  No princípio...    |
|    Êxodo           2             2  A terra era...     |
|    Levítico        3             3  Disse Deus...      |
|    ...             ...           ...                   |
|                                                        |
|  [ Anterior ]                          [ Próximo ]     |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Bíblia", h2 para cada coluna, regiões header com nav e main; a entrada pelo teclado começa na lista de livros, e os itens selecionáveis têm foco visível.
- Estados: carregando livros, capítulos ou versículos (indicação de progresso na própria coluna); erro de conexão com opção de tentar de novo; capítulo sem versículos disponível com mensagem clara.
- O texto dos versículos aparece como a API devolve, sem edição pelo front-end (hipótese).

## T6. Quiz: uma pergunta por vez (Q1)

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
|                                                        |
|   Pergunta 3 de [N]                                    |
|                                                        |
|   Texto da pergunta aparece aqui?                      |
|                                                        |
|   ( ) Resposta A                                       |
|   ( ) Resposta B                                       |
|   ( ) Resposta C                                       |
|                                                        |
|   [ Responder ]                                        |
|                                                        |
|   Depois de responder:                                 |
|   [OK] Certo!  ou  [X] Errado. A resposta era ...      |
|   [ Próxima pergunta ]                                 |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Quiz", a pergunta é uma legenda do grupo de respostas, regiões header com nav e main; o resultado "Certo" ou "Errado" usa ícone e texto, nunca só cor, e é anunciado a leitores de tela; a entrada pelo teclado começa na primeira resposta.
- Estados: carregando perguntas; sem perguntas disponíveis com mensagem clara; erro ao enviar a resposta com opção de tentar de novo sem perder a escolha.
- O número de perguntas por rodada e o formato das respostas dependem da API e ficam como hipótese a confirmar.

## T7. Quiz: resultado da rodada

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
|                                                        |
|   Fim da rodada                                        |
|                                                        |
|   Você acertou [X] de [N] perguntas                    |
|   Pontuação: [P]                                       |
|                                                        |
|   [ Jogar de novo ]        [ Voltar ao início ]        |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Fim da rodada", regiões header com nav e main; a entrada pelo teclado começa em "Jogar de novo".
- O ranking não aparece nesta tela porque fica para depois da primeira versão (BL-6).

## T8. Versículo do dia (Could Have)

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
|                                                        |
|   Versículo do dia                                     |
|   "Texto do versículo..."                              |
|   Livro capítulo:versículo                             |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 ou h2 "Versículo do dia", região main; o texto é lido pelo leitor de tela como citação.

## T9. Perfil (Could Have)

```
+--------------------------------------------------------+
| Jornada Bíblica   [Bíblia] [Quiz] [Perfil]    [Sair]   |
+--------------------------------------------------------+
|                                                        |
|   Perfil                                               |
|   Nome:   [nome]                                       |
|   E-mail: [e-mail]                                     |
|                                                        |
+--------------------------------------------------------+
```

- Acessibilidade: h1 "Perfil", regiões header com nav e main; a entrada pelo teclado começa no menu.

## Princípios aplicados a todas as telas

- Cada tela tem um único botão principal, com o mesmo lugar e o mesmo nome em telas parecidas.
- Os campos têm rótulos visíveis, não só texto de exemplo (Q6).
- Contraste suficiente e uso completo pelo teclado, com foco visível (Q6).
- Em cada tela com dados vindos da API, os estados carregando, vazio e erro são desenhados e usam texto claro.
- A prioridade de dispositivos é computador (Q2); como o celular não é o foco, o desenho para telas pequenas não foi detalhado e fica como hipótese a tratar nas próximas etapas.

## Assumptions & Open Questions

- A interface em português é hipótese.
- Os campos do cadastro, o número de perguntas por rodada e o formato das respostas dependem da API e precisam ser confirmados.
- A escolha entre T4a e T4b fica para você decidir ao revisar estes rascunhos (Q5).
