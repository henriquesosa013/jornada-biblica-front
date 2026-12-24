# Intent Capture — Perguntas

## Sources

- [desc] Initial description: "Criar um front-end para a minha API https://github.com/henriquesosa013/jornada-biblica-api"
- [scope] Workflow-selected scope: `mvp`.

Contexto lido no repositório da API (apenas para formular as perguntas; nada daqui vira afirmação nos artefatos sem passar por uma resposta confirmada): a API "Jornada Bíblica" oferece autenticação, leitura da Bíblia, quiz com ranking, batalhas, anúncios, FAC (fale conosco), rede social, feed, notificações e relatórios para administradores.

## Q1. [Produto] Qual problema o front-end resolve?

Hoje a sua API só pode ser usada por quem chama as rotas diretamente (por exemplo, pela documentação Swagger). Queremos entender o que está faltando para as pessoas.

- A. Ainda não existe nenhuma interface: as pessoas não conseguem usar o jogo sem chamar a API diretamente
- B. Já existe outra interface (por exemplo, um app); este front-end seria mais um canal de acesso
- C. A necessidade principal é ter um painel para administrar o conteúdo (FAC, anúncios, relatórios)
- D. Ainda não definido
- X. Other (please specify)

[Answer]: X. uma interface para melhor usabilidade

## Q2. [Produto] Quem vai usar o front-end?

- A. Jogadores finais (quem lê a Bíblia, responde quiz e participa de batalhas)
- B. Administradores (quem gerencia FAC, anúncios e relatórios)
- C. Os dois grupos, com telas diferentes para cada um
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q3. [Produto] O que a primeira versão precisa permitir fazer?

Escolha o recorte mais próximo do que você quer ver funcionando primeiro. A API oferece mais do que isso; o restante pode ficar para versões seguintes.

- A. Criar conta, entrar e ler a Bíblia (livros, capítulos, versículos e versículo do dia)
- B. Criar conta, entrar e jogar o quiz com pontuação e ranking
- C. Todas as áreas que a API já oferece, de forma básica
- D. Ainda não definido
- X. Other (please specify)

[Answer]: D

## Q4. [Produto] Como saberemos que deu certo?

- A. Uma pessoa nova consegue criar conta e jogar uma rodada de quiz sem ajuda
- B. Um número de cadastros ou de usuários ativos em um prazo definido por você
- C. O front-end funciona de ponta a ponta contra a API publicada, para demonstração ou portfólio
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q5. [Produto] Por que fazer isso agora?

- A. A API já está pronta e a interface é o que falta para colocar o jogo no ar
- B. Há um lançamento ou um público esperando (por exemplo, igreja ou comunidade)
- C. É um projeto pessoal, de estudo ou de portfólio, sem data externa
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Q6. [Produto] O que esta primeira versão não precisa fazer? (select all that apply)

Escreva as letras separadas por vírgula, por exemplo: `A, C`.

- A. Área de administração e relatórios
- B. Recursos sociais (feed, conexões entre usuários, batalhas)
- C. Envio de fotos e arquivos, e anúncios
- D. Nada definido ainda sobre o que fica de fora
- X. Other (please specify)

[Answer]: A, B, C

## Q7. [Gestão] Quem decide o que entra e o que fica de fora?

- A. Só você
- B. Você decide, ouvindo um grupo (testadores, amigos, igreja ou comunidade)
- C. Outras pessoas também participam da decisão de escopo e prioridade
- D. Ainda não identificado
- X. Other (please specify)

[Answer]: D

## Q8. [Gestão] Há alguma necessidade de comunicação ou de acompanhamento com outras pessoas?

- A. Nenhuma; sigo o trabalho sozinho
- B. Atualizações informais quando houver novidades
- C. Um acompanhamento periódico combinado (por exemplo, semanal)
- D. Não aplicável ou ainda não definido
- X. Other (please specify)

[Answer]: A

## Q9. [Produto] Os administradores usam o front-end já na primeira versão?

Follow-up: você disse que os dois grupos vão usar o front-end (Q2: jogadores e administradores), mas também que administração e relatórios ficam fora da primeira versão (Q6). Precisamos entender como as duas respostas se encaixam.

- A. Os administradores só passam a usar o front-end em versões futuras; a primeira versão é só para jogadores
- B. A primeira versão inclui o mínimo de administração (por exemplo, responder FAC), e os relatórios ficam para depois
- C. Na primeira versão os administradores continuam usando a API diretamente (por exemplo, pelo Swagger)
- D. Ainda não definido
- X. Other (please specify)

[Answer]: D

## Q10. [Produto] Qual é o núcleo da primeira versão?

Follow-up: você deixou em aberto o que a primeira versão deve permitir (Q3), mas excluiu administração, recursos sociais e uploads/anúncios (Q6). Sobram conta e login, leitura da Bíblia e quiz com ranking.

- A. Conta e login, e leitura da Bíblia
- B. Conta e login, e quiz com ranking
- C. Conta e login, leitura da Bíblia e quiz com ranking
- D. Ainda não definido
- X. Other (please specify)

[Answer]: C

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
