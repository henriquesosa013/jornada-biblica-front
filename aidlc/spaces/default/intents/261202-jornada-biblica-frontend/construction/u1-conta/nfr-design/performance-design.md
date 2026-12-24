# Desenho de Desempenho e Qualidade de Uso — u1-conta

Base: `performance-requirements`, `functional-spec`, `tech-stack-decisions` e `contract-summary`.

## Retorno visual em chamadas (NFR1.1 a NFR1.4)

Todo o controle de tempo fica no ApiClient; a tela só mostra o que recebe.

```
chamada(rota, corpo, onEstado):
  inicia cancelamento (AbortController) com limite de 60 s
  agenda aviso "carregando" em 1 s e aviso "demora" em 5 s
  ao responder: cancela os avisos e devolve ok ou erro
  ao estourar 60 s: aborta e devolve erro unavailable
```

| Requisito | Solução |
|---|---|
| NFR1.1 | O ApiClient chama o retorno de estado `loading` aos 1 s; o SharedUi mostra o indicador |
| NFR1.2 | O ApiClient chama `slow` aos 5 s; o SharedUi mostra "A conexão está demorando. Aguarde um instante." |
| NFR1.3 | O cancelamento por tempo aos 60 s devolve `unavailable`; o SharedUi mostra o erro com "Tentar de novo", que repete a mesma chamada |
| NFR1.4 | Cada formulário guarda um indicador de envio em andamento: enquanto verdadeiro, o botão fica desativado e mostra o indicador desde o clique, sem esperar 1 s, e um segundo envio é ignorado (proteção na ação, não só no botão). O indicador de página aos 1 s vale para o restante da tela |

Os três tempos (1, 5 e 60 s) foram confirmados em `nfr-design-questions.md` (Q1) e são constantes de uma única configuração, fáceis de ajustar depois de medir a API publicada.

## Telas e navegadores (NFR2.1, NFR3.1, NFR3.2)

| Requisito | Solução |
|---|---|
| NFR2.1 | Só recursos do navegador amplamente disponíveis nas duas últimas versões de Chrome, Edge e Firefox; o alvo de compilação do Vite é fixado nessas versões; a verificação manual dos três navegadores entra no ponto de verificação |
| NFR3.1 | Layout em grade fluida com o Bootstrap e largura mínima de 1024 px; nada com largura fixa maior que o contêiner; verificação manual em 1024 px |
| NFR3.2 | Contêiner central com largura máxima de 1140 px. O padrão do Bootstrap 5 é maior nas telas muito largas (1320 px a partir de 1400 px), então o tema sobrescreve o tamanho máximo do contêiner para as faixas `xl` e `xxl` com 1140 px, no mesmo arquivo de tema; um teste de estilo confere o valor |

## Acessibilidade (NFR4.1 a NFR4.4)

| Requisito | Solução |
|---|---|
| NFR4.1 | As cores do tema (`design-system-mapping`) já passam 4,5:1; o tema é aplicado em um único arquivo; a auditoria do navegador (Lighthouse, que fica dentro do próprio navegador e não é dependência do projeto) é rodada à mão em cada tela no ponto de verificação |
| NFR4.2 | Só elementos nativos para ações (botões e links) e foco visível definido no tema; o Bootstrap não remove o contorno de foco |
| NFR4.3 | O componente de campo exige um texto de rótulo; o erro é ligado ao campo por descrição e anunciado; testes buscam os campos pelo rótulo |
| NFR4.4 | O idioma da página é definido na página base; o link "Pular para o conteúdo" é o primeiro item do AppShell |

## Orçamento

Sem orçamento de tamanho do pacote nesta parte: não há requisito de origem. Será revisto se a medição mostrar lentidão no carregamento.
