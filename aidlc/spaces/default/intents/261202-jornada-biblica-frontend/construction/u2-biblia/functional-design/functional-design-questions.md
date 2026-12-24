# Perguntas de Functional Design — u2-biblia

Esta parte substitui a tela provisória da Bíblia pela leitura real (T5): três colunas (Livros, Capítulos, Texto), botões de capítulo anterior e próximo, sem login. Quase tudo já está decidido nos mockups e nos critérios de aceite (AC2.1.1 a AC2.2.3). Restam duas decisões que mudam o comportamento da tela.

## Q1. [Produto] O livro e o capítulo escolhidos aparecem no endereço da página?

Contexto: define o que acontece ao recarregar a página, ao usar o botão voltar do navegador e ao copiar o endereço para mandar a alguém.

- A. Sim: o endereço mostra o que está aberto, por exemplo `/biblia/Gênesis/1`. Recarregar mantém o capítulo, "voltar" volta ao capítulo anterior e dá para compartilhar o link. Um pouco mais de trabalho nas rotas.
- B. Não: a escolha fica só na memória da tela. Recarregar volta à tela "Escolha um livro para começar." e o botão "voltar" sai da Bíblia. Mais simples, mas ruim para leitura.
- X. Other (please specify)

[Answer]: A. Sim: o endereço mostra o que está aberto (`/biblia/<livro>/<capítulo>`).

## Q2. [Desenvolvedor] Como definir a ordem tradicional dos livros (AC2.1.1)?

Contexto: a API devolve a lista de livros em `GET /bible/books`, mas não está documentado em que ordem. O critério de aceite diz "ordem tradicional" e está marcado como suposição.

- A. Confiar na ordem que a API devolve e conferir na verificação com a API local; se vier fora da ordem, a correção é feita depois. Sem lista fixa no site.
- B. O site guarda uma lista fixa dos 66 livros na ordem tradicional e ordena a resposta da API por ela. Garante a ordem, mas se o nome de algum livro na API for escrito diferente (acento, abreviação), ele cai no fim da lista.
- X. Other (please specify)

[Answer]: A. Confiar na ordem que a API devolve e conferir na verificação com a API local; sem lista fixa no site.
