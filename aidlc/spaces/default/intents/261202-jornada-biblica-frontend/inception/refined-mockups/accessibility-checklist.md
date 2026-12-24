# Lista de Verificação de Acessibilidade

Nível escolhido: básico recomendado (`requirements`, NFR4), com apoio simples a leitor de tela onde não custa quase nada. Base: `mockups.md`, `stories`, `wireframes`, `user-flow` e `team-practices`.

## Obrigatórios (NFR4)

- [ ] Contraste de texto de pelo menos 4,5:1 em todas as telas
- [ ] Todas as ações pelo teclado: menu, formulários, listas da Bíblia e quiz
- [ ] Foco sempre visível
- [ ] Todo campo com rótulo visível

## Recomendados

- [ ] Certo e errado com ícone e texto, nunca só cor
- [ ] Um título h1 por tela e regiões de cabeçalho, navegação e conteúdo
- [ ] Idioma da página definido como português do Brasil
- [ ] Mensagens de carregando, erro e resultado anunciadas
- [ ] Zoom de 200% sem perder conteúdo
- [ ] Link "Pular para o conteúdo"

## Como verificar

- Percorrer cada fluxo usando só o teclado.
- Rodar a auditoria de acessibilidade do navegador (Lighthouse) em cada tela.
