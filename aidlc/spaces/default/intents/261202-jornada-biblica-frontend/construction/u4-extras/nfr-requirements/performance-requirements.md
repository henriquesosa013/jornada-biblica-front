# Requisitos de Desempenho e Qualidade de Uso — u4-extras

Base: `requirements` (NFR1 a NFR4), `functional-spec` de u4-extras, `contract-summary` (contratos 1 e 2) e os requisitos da u1-conta, reaproveitados (ApiClient, tempos, tema, componentes de estado). Não houve pergunta a você.

## Retorno visual em chamadas à API (NFR1)

| ID | Requisito | Como medir |
|---|---|---|
| NFR1.1 | As duas chamadas (versículo e perfil) mostram o carregando quando passam de 1 s, no lugar de cada uma | Teste com resposta atrasada em 1,2 s |
| NFR1.2 | Passados 5 s, o lugar mostra "A conexão está demorando. Aguarde um instante." | Teste com resposta atrasada em 5,2 s |
| NFR1.3 | Aos 60 s a chamada é cancelada: o perfil mostra o erro com "Tentar de novo"; o cartão do versículo some | Teste com relógio simulado |
| NFR1.4 | A página inicial aparece completa sem esperar o versículo, e uma resposta que chega depois de sair da tela é ignorada | Teste: botões presentes com a chamada pendente; teste que sai antes da resposta |

## Navegadores e telas (NFR2, NFR3)

| ID | Requisito | Como medir |
|---|---|---|
| NFR2.1 | Funciona nas duas últimas versões de Chrome, Edge e Firefox | Verificação manual |
| NFR3.1 | Sem rolagem horizontal a partir de 1024 px, inclusive com versículo longo e nome ou e-mail longos (quebra de linha) | Teste das classes de quebra; verificação manual |

## Acessibilidade básica (NFR4)

| ID | Requisito | Como medir |
|---|---|---|
| NFR4.1 | Contraste de texto de pelo menos 4,5:1 (cores do tema da u1-conta) | Lighthouse |
| NFR4.2 | Perfil utilizável pelo teclado, com foco visível; depois de "Tentar de novo" o foco vai ao título "Perfil" | Teste do elemento focado |
| NFR4.3 | O cartão tem título de seção e é anunciado sem mover o foco; como o `EstadoDaChamada` deixa o conteúdo pronto fora da região `aria-live` dele, o cartão tem uma região própria, sempre presente, que envolve o carregando e o versículo. Os dados do perfil ficam em lista de descrição, cada valor com o seu rótulo | Teste de que o versículo pronto está dentro da região `aria-live`; testes do perfil por papel e nome |

## Orçamento

Sem requisito de tamanho de pacote nem de tempo de abertura; nenhuma dependência nova.
