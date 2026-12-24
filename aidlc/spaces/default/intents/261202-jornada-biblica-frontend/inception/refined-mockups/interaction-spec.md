# Especificação de Interação — Front-end da Jornada Bíblica

Base: `mockups.md`, `stories`, `requirements`, `user-flow`, `wireframes` e `team-practices`.

## Regras gerais

- Um botão principal por tela.
- Enquanto envia, o botão fica desativado e mostra o indicador; isso impede envio repetido.
- Mensagens aparecem na própria tela, perto da ação; não há avisos flutuantes que somem sozinhos.
- Nada digitado é apagado por um erro.
- Não há janelas sobrepostas (modais).
- Computador a partir de 1024 px, sem rolagem horizontal; abaixo disso não há desenho próprio.

## Rotas e acesso

| Tela | Acesso | Sem login |
|---|---|---|
| Página inicial | Aberta | Mostra cadastro e leitura |
| Criar conta, Entrar | Aberta | Logada, volta à página inicial (suposição) |
| Bíblia | Aberta | Funciona normalmente |
| Quiz, Resultado, Perfil | Exige conta | Vai para Entrar e depois retorna |

## Recusas da API

| Recusa | Como reconhecer | O que a tela faz |
|---|---|---|
| Login expirado ou inválido | 401, ou 400 com a mensagem "erro no token" | Apaga a sessão, vai para Entrar com aviso; ao entrar, volta à tela (no quiz, rodada nova) |
| Pergunta já respondida | 400 com "você já respondeu essa pergunta" | Avisa e segue para a próxima, fora da contagem |
| E-mail já cadastrado | 400 com "usuario ja existe" | Aviso no cadastro |
| Login: usuário inexistente ou senha errada | 404 ou 400 no login | "E-mail ou senha incorretos." |
| Qualquer outra | Demais códigos | Erro comum com "Tentar de novo" |

## Componentes

### Barra de navegação

| Campo | Valor |
|---|---|
| Estados | sem login, logada, item atual |
| Entradas | se há sessão; rota atual |
| Teclado | Tab percorre os itens; Enter abre |
| Leitor de tela | região de navegação; item atual anunciado como página atual |

### Campo de formulário

| Campo | Valor |
|---|---|
| Estados | padrão, foco, erro, desativado |
| Entradas | rótulo, tipo, valor, mensagem de erro |
| Validação | ao sair do campo e ao enviar |
| Acessibilidade | rótulo ligado ao campo; erro ligado ao campo e anunciado |

### Bloco de estado de carregamento e erro

| Campo | Valor |
|---|---|
| Estados | oculto, carregando, demorando, erro, vazio |
| Entradas | situação da chamada; ação de tentar de novo; texto de vazio |
| Acessibilidade | mudanças anunciadas sem roubar o foco |

### Alternativas do quiz

| Campo | Valor |
|---|---|
| Estados | livre, escolhida, travada, certa, errada |
| Entradas | textos das alternativas; escolha; alternativa certa (só depois da resposta) |
| Teclado | setas mudam a escolha; Tab vai para "Responder" |
| Foco | após o retorno, o foco vai para a caixa de resultado |

### Colunas da Bíblia

| Campo | Valor |
|---|---|
| Estados | sem escolha, carregando, com dados, vazio, erro, por coluna |
| Entradas | livros, capítulos, versículos, escolhas atuais |
| Teclado | Tab entra em cada coluna; Enter escolhe |
| Foco | ao trocar de capítulo pelos botões do rodapé, o foco vai para o título do texto |

## Responsividade

| Largura | Comportamento |
|---|---|
| 1024 px a 1439 px | Layout completo |
| 1440 px ou mais | Conteúdo limitado a 1140 px e centralizado |
