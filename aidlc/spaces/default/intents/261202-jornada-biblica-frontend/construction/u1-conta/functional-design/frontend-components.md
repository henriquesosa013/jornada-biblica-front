# Componentes de Tela — u1-conta

Base: `functional-spec.md`, `components`, `mockups`, `interaction-spec`, `design-system-mapping` e `accessibility-checklist`. Descrição em termos de componentes, sem escolha de tecnologia.

## Hierarquia

```
AppShell
  |-- Barra de navegação (menu)
  |-- Rotas
  |     |-- PáginaInicial (T1)
  |     |-- CriarConta (T2)
  |     |-- Entrar (T3)
  |     |-- BíbliaProvisória
  |     |-- QuizProvisório (protegido)
  |-- Guarda de rota protegida
SharedUi
  |-- CampoDeFormulário
  |-- AvisoNaTela
  |-- EstadoDaChamada (carregando, demora, erro, vazio)
```

Fora da árvore visual: SessionStore e ApiClient, descritos em `functional-spec.md`.

## Componentes

### Barra de navegação
- **Entradas**: se há sessão; rota atual.
- **Estado**: sem sessão (Bíblia, Entrar, Criar conta) ou logada (Bíblia, Quiz, Sair); item atual destacado com sublinhado, não só com cor.
- **Interação**: o nome do site leva à página inicial; "Sair" chama o fim da sessão.
- **Acessibilidade**: região de navegação; item atual marcado como página atual; navegável por teclado.

### Guarda de rota protegida
- **Entradas**: se há sessão; rota pedida.
- **Comportamento**: sem sessão, guarda a rota em `returnTo` e envia a Entrar; com sessão, mostra a tela.

### PáginaInicial (T1)
- **Entradas**: se há sessão.
- **Estados**: sem sessão ou logada, como em F1.
- **Interação**: botão principal e secundário conforme o estado.
- **Acessibilidade**: um título principal, regiões de cabeçalho e conteúdo.

### CriarConta (T2) e Entrar (T3)
- **Estado do formulário**: campos, erros por campo, enviando, erro geral, aviso no topo (conta criada, e-mail já usado, acesso expirado).
- **Entradas**: e-mail sugerido; aviso a mostrar.
- **Validação**: ao sair do campo e ao enviar; nome, e-mail e senha não vazios; e-mail com formato válido (Q1: sem tamanho mínimo de senha).
- **Interação**: botão desativado e com indicador enquanto envia; "Mostrar" alterna a visibilidade da senha; link entre as duas telas.
- **Acessibilidade**: rótulo visível ligado a cada campo; erro ligado ao campo e anunciado; foco inicial no primeiro campo; erros nunca só por cor.

### EstadoDaChamada
- **Estados**: oculto, carregando, demora, erro, vazio.
- **Entradas**: situação da chamada; ação de tentar de novo; texto de vazio.
- **Acessibilidade**: mudanças anunciadas sem mover o foco.

### AvisoNaTela
- **Variantes**: sucesso, informação, erro; sempre com texto, e ícone nas de erro e sucesso.

### Telas provisórias (Bíblia e Quiz)
- **Conteúdo**: título da área e "Em construção".
- **Observação**: serão substituídas por u2-biblia e u3-quiz sem mudar a rota nem o item de menu.

## Integração com a API

| Ação | Chamada | Resultado tratado |
|---|---|---|
| Cadastro | `POST /register` | ok, `email-in-use`, `unavailable`, `unexpected` |
| Login | `POST /login` | ok, `bad-credentials`, `unavailable`, `unexpected` |

Pontos de encaixe para as próximas partes, conforme o contrato 4: rotas registradas por área, itens de menu com rótulo, rota e exigência de login, e um lugar reservado na página inicial para o cartão do versículo.

## Acessibilidade e responsividade

- Layout de computador a partir de 1024 px, sem rolagem horizontal.
- Contraste de pelo menos 4,5:1 e foco visível em todos os elementos.
- Link "Pular para o conteúdo" como primeiro item focável.
- Idioma da página: português do Brasil.
