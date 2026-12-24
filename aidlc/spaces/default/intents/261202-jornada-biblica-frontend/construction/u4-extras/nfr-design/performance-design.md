# Desenho de Desempenho e Qualidade de Uso — u4-extras

Base: `performance-requirements`, `security-requirements`, `tech-stack-decisions`, `functional-spec` e `contract-summary`. Reaproveita o ApiClient, o `EstadoDaChamada` e o tema da u1-conta.

## Chamadas e avisos (NFR1.1 a NFR1.4)

As duas telas usam o mesmo padrão já usado na linha da pontuação do quiz: um efeito que chama a API, guarda o resultado e tem limpeza com marca `cancelado`, que ignora a resposta depois de sair da tela (e a primeira das duas execuções do modo estrito). O efeito só muda estado nos retornos assíncronos.

| Lugar | Antes de 1 s | Espera | Falha |
|---|---|---|---|
| Cartão do versículo | nada | "Carregando…" e aviso de demora | lugar vazio |
| Perfil | título "Perfil" | "Carregando…" e aviso de demora | erro com "Tentar de novo", que repete a chamada |

No perfil, um contador de tentativa entra nas dependências do efeito e acompanha o resultado guardado: "Tentar de novo" sobe o contador, o estado volta a pendente na mesma renderização e a chamada é repetida.

A página inicial desenha título e botões sem depender do cartão. Não há temporizador próprio: os tempos são os do ApiClient.

## Anúncio e foco (NFR4.2, NFR4.3)

O cartão envolve tudo numa região `aria-live="polite"` sempre presente; o carregando e o versículo entram dentro dela. No cartão, os textos de carregando e de demora são desenhados direto nessa região, sem o `EstadoDaChamada`, para não haver uma região de anúncio dentro de outra (o texto de demora é o mesmo, `SLOW_TEXT`). No perfil, "Tentar de novo" leva o foco ao título "Perfil" (`tabIndex={-1}`) antes de o botão sumir. Os dados do perfil ficam numa lista de descrição (`dl`, `dt`, `dd`).

## Layout (NFR2.1, NFR3.1, NFR4.1)

Cartão do Bootstrap com largura máxima de cerca de 720 px abaixo dos botões; texto, nome e e-mail com quebra de palavra longa (`text-break`). Só recursos padrão do navegador e cores do tema.

## Alternativas consideradas

| Decisão | Rejeitada | Motivo |
|---|---|---|
| Região de anúncio própria no cartão | Mudar o `EstadoDaChamada` para incluir o conteúdo pronto | mudaria o anúncio das telas já prontas |
