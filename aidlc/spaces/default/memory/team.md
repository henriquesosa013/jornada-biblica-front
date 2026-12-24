# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- Trabalhamos sozinhos, em um único ramo de integração, sem ramos de longa duração (desenvolvimento baseado em tronco).
- Cada pedaço de trabalho (Bolt) é integrado ao ramo de integração por squash, virando um único commit nomeado pelo slug do Bolt.
- Um commit pedido vai para o ramo em que já estamos; um ramo novo só é criado quando pedirmos.
- Não há revisão de pull request por terceiros, já que somos uma pessoa só; a revisão é a nossa aprovação nos pontos de decisão do fluxo.
- **Integration branch**: master

## Walking Skeleton

- Começamos por uma fatia fina de ponta a ponta (um esqueleto que roda do início ao fim), para provar que as peças se conectam antes de entrarem as funções reais.
- A fatia inicial é "criar conta e entrar", funcionando contra a API local e contra a API publicada, antes das telas de leitura e quiz.
- Depois que a fatia inicial for verificada e aprovada, o restante do núcleo segue Unit por Unit; a escolha entre continuar automaticamente ou revisar cada checkpoint é feita no início da Construção.

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: na entrevista (Q4), a escolha foi escrever os testes depois do código de cada parte, que é a ordem padrão do framework e a de menor atrito para quem trabalha sozinho e ainda está aprendendo front-end.
- **Ordering**: Implementar cada camada testável aplicável e, em seguida, escrever e executar os testes dessa camada.
- **Cobertura**: piso de 80% de cobertura de linhas e execução automática dos testes antes de integrar (padrão do plano `mvp`, mantido na entrevista, Q5).
- **Estratégia de testes**: segue a `Test Strategy` ativa; os pisos do plano são aditivos e não a reduzem.
- **Em aberto**: ferramentas de teste e de cobertura dependem da ferramenta de front-end, que ainda não foi escolhida; serão definidas junto com ela em etapas posteriores.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- Publicamos o front-end automaticamente a cada integração no ramo de integração, em um único ambiente público de demonstração, sem aprovação manual e sem ambiente de staging separado.
- A publicação é simples e gratuita (restrição C-T3), sem orçamento de hospedagem (C-O3); nenhum serviço pago é presumido.
- Durante o desenvolvimento o front-end aponta para a API local; na publicação aponta para a API publicada. O endereço da API fica em variável de ambiente, não no código.
- **Em aberto**: serviço de hospedagem específico e uso de pipeline de CI (decisões de etapas posteriores, sujeitas ao orçamento).

## Code Style

- Adiamos a escolha de formatador e linter até a ferramenta de front-end ser escolhida; as ferramentas de estilo serão escolhidas junto com ela.
- Seguimos as convenções idiomáticas da linguagem escolhida (por exemplo, camelCase em JS/TS), sem regras de nomenclatura globais além disso.
- Quando houver verificação automática de estilo, ela roda antes de integrar e uma falha bloqueia a integração.
- **Em aberto**: quais formatador e linter serão usados.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
