# Requisitos de Desempenho e Qualidade de Uso — u2-biblia

Base: `requirements` (NFR1 a NFR4), `functional-spec` e `frontend-components` de u2-biblia, `contract-summary` (contrato 2) e os requisitos da parte u1-conta, que esta parte reaproveita sem reescrever (ApiClient, tempos, tema, componentes de estado). Cada requisito detalhado herda o ID do requisito de origem e acrescenta um número. Não houve pergunta a você nesta etapa: não há decisão nova de desempenho, só a aplicação dos mesmos limites às três colunas da Bíblia.

## Retorno visual em chamadas à API (NFR1)

| ID | Requisito | Como medir |
|---|---|---|
| NFR1.1 | Cada coluna (Livros, Capítulos, Texto) mostra o indicador de carregando quando a sua chamada passa de 1 s, usando o aviso `loading` do ApiClient da u1-conta | Teste com resposta simulada atrasada em 1,2 s em cada uma das três chamadas: o indicador aparece só na coluna da chamada |
| NFR1.2 | Passados 5 s sem resposta, a coluna mostra "A conexão está demorando. Aguarde um instante." | Teste com resposta atrasada em 5,2 s |
| NFR1.3 | Aos 60 s a chamada é cancelada e a coluna mostra o erro com "Tentar de novo"; o botão repete só a chamada daquela coluna, para a escolha atual | Teste com resposta que nunca chega, com relógio simulado; um segundo teste confere que as outras colunas não são apagadas |
| NFR1.4 | Uma resposta atrasada de uma escolha antiga (livro ou capítulo trocado enquanto a chamada estava em andamento) nunca aparece sobre a escolha atual, nem seus avisos de demora | Teste: trocar de livro com a primeira resposta ainda pendente; só a segunda resposta é mostrada |
| NFR1.5 | O maior capítulo esperado (Salmos 119, 176 versículos) é mostrado inteiro, sem paginação, e a tela continua respondendo | Teste que renderiza 176 versículos e confere que todos aparecem; verificação manual de rolagem e de troca de capítulo com a API local |

Os limites de 1 s, 5 s e 60 s são os da configuração única do ApiClient (u1-conta); esta parte não define tempos próprios.

## Navegadores e telas (NFR2, NFR3)

| ID | Requisito | Como medir |
|---|---|---|
| NFR2.1 | A tela da Bíblia funciona nas duas últimas versões estáveis de Chrome, Edge e Firefox, sem recurso exclusivo de um deles | Verificação manual do percurso (escolher livro, capítulo, anterior e próximo, recarregar, voltar) nos três navegadores |
| NFR3.1 | A partir de 1024 px de largura não há rolagem horizontal da página; as colunas Livros e Capítulos rolam na vertical dentro de si, e o texto rola com a página | Verificação manual em 1024 px e 1440 px; teste automático não exigido |
| NFR3.2 | Em 1440 px ou mais, o conteúdo fica limitado a 1140 px e centralizado, e a largura de leitura do texto é de até 70 caracteres | Verificação manual (o limite de 1140 px é do tema da u1-conta) |

Abaixo de 1024 px não há desenho próprio, conforme `requirements`.

## Acessibilidade básica (NFR4)

| ID | Requisito | Como medir |
|---|---|---|
| NFR4.1 | Contraste de texto de pelo menos 4,5:1, inclusive no item de livro e de capítulo escolhidos e nos botões desativados de "anterior" e "próximo" | Cores do tema conferidas; auditoria do navegador (Lighthouse) da tela sem falha de contraste |
| NFR4.2 | Livros, capítulos e botões de capítulo vizinho utilizáveis só pelo teclado, com foco visível; ao trocar de capítulo pelo rodapé o foco vai para o cabeçalho do texto | Percurso manual só com o teclado; teste que confere o foco no cabeçalho depois do clique em "Próximo capítulo" |
| NFR4.3 | Cada coluna é uma região com nome ("Livros", "Capítulos", "Texto do capítulo"); cada botão de capítulo tem o nome "Capítulo <n>"; o item escolhido é marcado por `aria-current` além da cor | Testes com a consulta por papel e nome; auditoria sem falha de rótulo |
| NFR4.4 | Idioma da página em português do Brasil e link "Pular para o conteúdo" já existentes na base da u1-conta continuam valendo na tela da Bíblia | Teste de presença no AppShell já existente; nada a acrescentar nesta parte |

## Orçamento

Sem orçamento de tamanho do pacote nem de tempo de abertura: não há requisito de origem. Esta parte não acrescenta dependência (ver `tech-stack-decisions.md`), então o tamanho do pacote só cresce com o código da tela.
