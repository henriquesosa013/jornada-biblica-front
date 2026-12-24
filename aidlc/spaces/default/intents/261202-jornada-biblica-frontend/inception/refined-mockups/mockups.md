# Mockups Refinados — Front-end da Jornada Bíblica

Base: `wireframes`, `user-flow`, `stories`, `requirements`, `team-practices` e as respostas em `refined-mockups-questions.md`. Descrição estruturada, com os textos reais da tela. Tema claro com azul, componentes de biblioteca pronta (Bootstrap), computador a partir de 1024 px.

## Moldura comum a todas as telas

- Barra superior azul. À esquerda, "Jornada Bíblica", que leva à página inicial.
- Itens sem login: "Bíblia", "Entrar", "Criar conta".
- Itens logada: "Bíblia", "Quiz", "Sair" (e "Perfil" quando a US5.1 entrar).
- A área atual fica destacada com sublinhado, não só com cor.
- Conteúdo centralizado, largura máxima de 1140 px, fundo claro.

## Estados comuns a toda chamada à API (NFR1)

| Momento | O que aparece |
|---|---|
| Até 1 s | Indicador de carregando no lugar do conteúdo ou dentro do botão |
| Após 5 s | "A conexão está demorando. Aguarde um instante." |
| Após 60 s ou falha | Caixa de erro: "Não foi possível falar com o servidor." e botão "Tentar de novo" |

Vale para cadastro, login, livros, capítulos, versículos, rodada, resposta, pontuação, versículo do dia e perfil. As telas abaixo citam só o que é próprio de cada uma.

## T1. Página inicial (US1.4, US4.1)

- Título: "Jornada Bíblica". Subtítulo: "Leia a Bíblia e teste o que você sabe."
- Sem login: botão principal "Começar agora" (abre o cadastro) e botão secundário "Ler a Bíblia".
- Logada: botão principal "Jogar o quiz" e botão secundário "Ler a Bíblia". É a tela que abre depois do login.
- Abaixo (Could Have): cartão "Um versículo para você" com texto e referência. Se falhar, o cartão não aparece.

## T2. Criar conta (US1.1)

- Cartão central estreito. Título "Criar conta".
- Campos com rótulo acima: "Nome", "E-mail", "Senha" (com botão "Mostrar").
- Botão principal "Criar conta"; abaixo, "Já tem conta? Entrar".
- Erros por campo: "Informe seu nome.", "Informe um e-mail válido.", "Informe uma senha.".
- E-mail repetido: aviso no topo do cartão, "Este e-mail já tem uma conta.", com link "Entrar".

## T3. Entrar (US1.2, US1.3)

- Título "Entrar". Campos "E-mail" e "Senha". Botão "Entrar". Link "Ainda não tem conta? Criar conta".
- Vindo do cadastro: aviso verde "Conta criada. Entre para continuar." e e-mail preenchido.
- Vindo de login expirado: aviso "Seu acesso expirou. Entre de novo para continuar."
- Dados errados: "E-mail ou senha incorretos."

## T5. Bíblia (US2.1, US2.2)

- Título "Bíblia". Três colunas: "Livros" (cerca de 25%), "Capítulos" (cerca de 15%), texto (restante).
- Livros: lista rolável, item escolhido em azul com marca.
- Capítulos: grade de botões numerados.
- Texto: cabeçalho "Gênesis 1", versículos com o número em destaque pequeno, largura de leitura de até 70 caracteres.
- Rodapé do texto: "Capítulo anterior" e "Próximo capítulo", desativados nas pontas.
- Antes de escolher: "Escolha um livro para começar." e "Escolha um capítulo.".
- Vazio: "Nenhum versículo encontrado para este capítulo."

## T6. Quiz (US3.1, US3.3, US3.4)

- Cartão central. Topo: "Pergunta 1 de 3" e barra de progresso.
- Pergunta em destaque; quatro alternativas como opções de seleção única, em blocos clicáveis.
- Botão "Responder", desativado sem escolha.
- Depois de responder, as alternativas ficam travadas:
  - Acerto: caixa verde com ícone de marca e "Certo!".
  - Erro: caixa vermelha com ícone de xis e "Errado. A resposta certa é: [texto].", com a alternativa certa marcada.
- Botão "Próxima pergunta" ou, na última, "Ver resultado".
- Já respondida: aviso "Essa pergunta já tinha sido respondida." e "Próxima pergunta".
- Sem perguntas novas: "Você já respondeu todas as perguntas. Que tal ler um capítulo?" e botão "Ir para a Bíblia".

## T7. Resultado da rodada (US3.2)

- Título "Fim da rodada". Número grande: "Você acertou 2 de 3". Abaixo: "Pontuação total: 14".
- Botões "Jogar de novo" (principal) e "Voltar ao início".
- Se alguma pergunta ficou fora da contagem, N considera só as contadas, com a nota "1 pergunta não entrou na contagem.". Se nenhuma contou: "Nenhuma pergunta entrou na contagem desta rodada." (suposição).
- Se a pontuação não carregar, o acerto continua visível e a linha de pontuação vira o erro comum.

## T9. Perfil (US5.1, Could Have)

- Título "Perfil". Lista: "Nome", "E-mail", "Pontuação".
