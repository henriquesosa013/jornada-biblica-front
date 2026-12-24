# Desenho de Desempenho e Qualidade de Uso — u2-biblia

Base: `performance-requirements`, `functional-spec`, `frontend-components`, `tech-stack-decisions` e o que a parte u1-conta já construiu (ApiClient com os avisos de 1 s e 5 s e o limite de 60 s, `EstadoDaChamada`, tema). Não houve pergunta a você: nenhuma decisão de desempenho ficou em aberto.

## Uma só forma de carregar uma lista (NFR1.1 a NFR1.4)

As três colunas têm a mesma necessidade: pedir uma lista, mostrar carregando e demora, tratar vazio e erro, repetir, e descartar resposta atrasada. Em vez de repetir isso três vezes, a área usa um único gancho de leitura (`useApiList`, em `src/bible/`), que recebe uma função que faz a chamada e uma chave e devolve `{estado, dados, tentarDeNovo}`.

O gancho é escrito para não guardar estado derivado dentro do efeito (a regra `react-hooks/set-state-in-effect` do ESLint do projeto, ativa no `verify`, reprova isso) e para tolerar o modo estrito do React, que executa cada efeito duas vezes em desenvolvimento:

- **Chave estável em texto.** A chave é um texto (por exemplo `"1 Samuel|3"`, montado pela coluna), ou `null` quando a coluna não tem escolha. O efeito depende desse texto e de um contador `tentativa`, nunca de um array novo a cada renderização.
- **Resultado marcado com a chave.** O que a chamada devolve é guardado como `{chave, status, dados}`, e o estado da coluna é calculado na renderização, não no efeito: chave `null` dá `idle` (os textos "Escolha um livro..." e "Escolha um capítulo."); resultado guardado com chave diferente da atual dá `pendente` (sem indicador, e sem mostrar os dados da chave antiga, o que cumpre NFR1.4 inclusive na renderização logo após a troca); resultado da chave atual dá o seu `status`.
- **Atualizações só dentro dos retornos assíncronos.** O efeito dispara a chamada e só chama `setState` dentro dos retornos de `onState` e do resultado, nunca de forma síncrona.
- **Limpeza.** O efeito devolve uma função de limpeza que marca a chamada daquele efeito como cancelada; os retornos de uma chamada cancelada são ignorados. Em modo estrito, a primeira chamada de desenvolvimento é descartada e vale a segunda (duas chamadas em desenvolvimento, uma em produção); a troca real de chave segue a mesma regra, o que substitui o contador por referência.

```
useApiList(chave, buscar):                  // chave: texto ou null
  [guardado, setGuardado] = estado {chave, status, dados}
  [tentativa, setTentativa] = contador
  efeito(chave, tentativa):
    se chave == null: sair
    cancelado = false
    buscar({onState: s => !cancelado && setGuardado({chave, status: s})})
      .then(r => !cancelado && setGuardado({chave, ...traduzir(r)}))
    limpeza: cancelado = true
  estado = chave == null ? 'idle'
         : guardado.chave != chave ? 'pendente' : guardado.status
  tentarDeNovo = () => setTentativa(t => t + 1)
```

`traduzir` devolve `ready` ou `empty` para sucesso e `error` para falha. Os dados guardados são os já normalizados pelo adaptador abaixo.

## Adaptador das três chamadas

Um arquivo `src/bible/bibleApi.js` tem três funções (`carregarLivros`, `carregarCapitulos`, `carregarVersiculos`) que recebem o ApiClient, fazem a chamada (`request({path})`, sem `auth`, com a consulta montada por `URLSearchParams`) e devolvem o mesmo formato `{ok, data}` ou `{ok:false, kind}`. É nelas, e não no gancho nem na tela, que ficam três regras do desenho funcional:

| Regra | Onde | Resultado |
|---|---|---|
| Validação do formato esperado: livros são textos, capítulos são números inteiros, versículos têm `versiculo` inteiro e `texto` em texto | `bibleApi.js` | Qualquer item fora do formato faz o resultado inteiro valer `{ok:false, kind:'unexpected'}`, que vira `error` na coluna |
| Ordenação: capítulos por número, versículos por `versiculo`; livros ficam na ordem da API | `bibleApi.js`, uma vez, quando a resposta chega | Não é refeita a cada renderização |
| Redução de capítulos repetidos (primeira ocorrência) | `bibleApi.js` | Vizinhos calculados sobre lista sem repetidos |

Versículos repetidos não são reduzidos: todos aparecem, como diz o desenho funcional.

| Requisito | Solução |
|---|---|
| NFR1.1 | O ApiClient chama `loading` aos 1 s; o gancho repassa e `EstadoDaChamada` mostra o indicador só na coluna daquela chamada. Antes de 1 s o estado é `pendente`, sem indicador, para não piscar em respostas rápidas |
| NFR1.2 | O ApiClient chama `slow` aos 5 s; `EstadoDaChamada` mostra "A conexão está demorando. Aguarde um instante." |
| NFR1.3 | O limite de 60 s é do ApiClient (`unavailable`); o gancho vira `error` e a coluna mostra o erro com "Tentar de novo", que chama `tentarDeNovo` só daquela coluna. As demais colunas mantêm o que têm |
| NFR1.4 | Cada coluna guarda o resultado com a chave a que ele pertence; ao trocar a chave (livro ou capítulo), a renderização já mostra `pendente` em vez dos dados da chave antiga, e a resposta e os avisos `loading` e `slow` da chamada antiga são ignorados pela limpeza do efeito. O ApiClient não tem como cancelar a chamada antiga por quem pede (não recebe sinal de cancelamento), então ela termina sozinha e o resultado é jogado fora; o custo é uma resposta pequena, aceito |

(Errata da construção: o livro e o capítulo são lidos de `useLocation().pathname`, e não de `useParams()['*']`, como explica a errata do `security-design.md`.)

Como o endereço é a fonte da escolha, a chave de cada coluna sai dele: Livros não tem chave (carrega uma vez); Capítulos usa o livro; Texto usa livro e capítulo. Trocar só o capítulo não recarrega Livros nem Capítulos.

## Capítulos grandes (NFR1.5)

O texto de um capítulo é renderizado inteiro, uma linha por versículo, com chave `versiculo` e posição para suportar versículos repetidos. Sem virtualização nem paginação: o maior capítulo esperado (Salmos 119) tem 176 itens simples, que o React renderiza sem problema. A ordenação (por número do versículo) e a redução de capítulos repetidos são feitas uma vez, quando a resposta chega, e não a cada renderização. Um teste renderiza 176 versículos e confere que todos aparecem.

## Foco ao trocar de capítulo (NFR4.2)

O cabeçalho "<livro> <n>" tem `tabIndex={-1}` (focável por programa, fora da ordem de Tab). Os botões "Capítulo anterior" e "Próximo capítulo" marcam, antes de mudar o endereço, uma intenção de foco guardada em referência; depois que o endereço muda e o cabeçalho existe (ele aparece assim que há capítulo no endereço, B4.1), um efeito foca o cabeçalho e apaga a marca. Escolher capítulo pela grade ou livro pela lista não move o foco, para não tirar a pessoa de onde ela está.

## Telas e navegadores (NFR2.1, NFR3.1, NFR3.2)

| Requisito | Solução |
|---|---|
| NFR2.1 | Só recursos de navegador amplamente disponíveis (CSS grid, `max-width` em `ch`, `overflow-y`, `:focus-visible`); o alvo de compilação já está fixado na u1-conta. Verificação manual do percurso da Bíblia nos três navegadores no ponto de verificação |
| NFR3.1 | Grade de três colunas (Livros 25%, Capítulos 15%, Texto o restante) com `min-width: 0` em cada uma, para que o texto longo não empurre a página para os lados. Livros e Capítulos têm altura máxima ligada à altura da janela e `overflow-y: auto` e rolam dentro de si; o Texto não tem rolagem própria e rola com a página (o texto de um capítulo é a leitura principal, e uma rolagem dentro da rolagem atrapalha). Nada com largura fixa maior que o contêiner. Verificação manual em 1024 px |
| NFR3.2 | O limite de 1140 px é o do tema da u1-conta (contêiner central); o texto dos versículos tem `max-width: 70ch`. As regras próprias da Bíblia ficam em um arquivo de estilo da área, `src/bible/bible.css`, sem recurso externo |

## Acessibilidade (NFR4.1 a NFR4.4)

| Requisito | Solução |
|---|---|
| NFR4.1 | O item escolhido usa o azul do tema com texto branco (par já conferido a 4,5:1 na u1-conta) e uma marca "✓" decorativa (`aria-hidden`), para não depender só da cor. O Bootstrap deixa botões desativados com 65% de opacidade, o que pode derrubar o contraste; `bible.css` define, para os botões "Capítulo anterior" e "Próximo capítulo" (variante `outline-primary` do React Bootstrap, em um contêiner `.bible-nav`), as variáveis do Bootstrap 5.3 `--bs-btn-disabled-color: #595959`, `--bs-btn-disabled-bg: #e9ecef`, `--bs-btn-disabled-border-color: #adb5bd` e `--bs-btn-disabled-opacity: 1`, o que dá uma razão de 5,907:1 (conta conferida pela revisão). O Lighthouse ignora controles desativados, então a verificação é essa conta, mais um teste que confere que os quatro valores existem em `bible.css`, e uma olhada manual no ponto de verificação |
| NFR4.2 | Livros e capítulos são botões nativos (`<button>`), então Tab, Enter e Espaço funcionam sem código extra; o foco visível é o do tema; foco no cabeçalho como acima |
| NFR4.3 | Cada coluna é uma `<section>` com `aria-labelledby` apontando para o seu título ("Livros", "Capítulos", "Texto do capítulo"); a grade de capítulos é um grupo (`role="group"`) com nome "Capítulos"; cada botão de capítulo tem o nome acessível "Capítulo <n>"; o item atual leva `aria-current="true"`. Os testes buscam por papel e nome |
| NFR4.4 | Idioma e link de salto já estão no AppShell; esta parte não os altera |

## Orçamento

Sem orçamento de tamanho: esta parte não acrescenta dependência. Se a medição mostrar lentidão no carregamento da primeira tela, o ponto a rever é o tamanho do CSS do Bootstrap (cerca de 229 kB na u1-conta), não a área da Bíblia.
