# Feasibility & Constraints — Perguntas

Contexto: a declaração de intenção (`intent-statement`) define um front-end para a sua API Jornada Bíblica, com núcleo de conta e login, leitura da Bíblia e quiz com ranking, e sucesso medido por funcionar de ponta a ponta contra a API publicada. O README da API informa que ela está publicada no Render, com documentação Swagger. Estas perguntas procuram o que pode limitar ou arriscar esse caminho.

## Q1. [Técnico] Contra qual versão da API o front-end vai funcionar?

Isso define o que precisa estar de pé para testar e demonstrar o front-end.

- A. Só contra a API publicada (a versão em produção)
- B. Contra a API rodando na sua máquina durante o desenvolvimento e, depois, contra a publicada
- C. Ainda não sei
- D. Ainda não definido
- X. Other (please specify)

[Answer]: B

## Q2. [Técnico] Você pode alterar a API se o front-end precisar?

Um site em navegador só consegue chamar uma API se ela permitir isso (a configuração se chama CORS), e pode ser preciso ajustar uma rota. Saber se a API pode mudar evita surpresas.

- A. Sim, posso alterar a API livremente
- B. Só pequenas alterações, sem mudar o que já funciona
- C. Não, a API deve ficar como está
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q3. [Técnico] Qual é a sua experiência com desenvolvimento de interfaces web?

Isso mostra o risco de aprendizado e ajuda a escolher o nível de ambição da primeira versão.

- A. Tenho experiência e posso construir sozinho com as ferramentas que já conheço
- B. Conheço JavaScript, mas estou aprendendo a fazer interfaces
- C. Tenho pouca experiência; o projeto também serve para aprender
- D. Ainda não definido
- X. Other (please specify)

[Answer]: X. front end nao tenho mt experiencia eu que montei a api do backend

## Q4. [Técnico] Onde pretende publicar o front-end?

- A. Onde for mais simples e gratuito
- B. Em uma conta AWS que já uso
- C. No mesmo serviço onde a API já está, ou em outro que eu já uso
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Q5. [Gestão] Qual é o orçamento para hospedar o front-end?

- A. Nenhum; só serviços gratuitos
- B. Um valor mensal pequeno, que eu defino depois
- C. Sem restrição de orçamento
- D. Ainda não definido
- X. Other (please specify)

[Answer]: D

## Q6. [Gestão] Quanto tempo você consegue dedicar ao projeto?

Como não há data externa, isso define o ritmo realista do plano.

- A. Poucas horas por semana
- B. Algumas horas por dia, de forma regular
- C. Dedicação quase integral
- D. Ainda não definido
- X. Other (please specify)

[Answer]: B

## Q7. [Conformidade] Há exigências de privacidade para os dados de quem se cadastra?

A API guarda cadastro de usuários. Isso importa se pessoas reais, e não só você, forem usar o sistema.

- A. É um projeto de estudo ou portfólio, sem usuários reais além de mim e de testadores; sem exigência formal
- B. Haverá usuários reais e preciso me preocupar com privacidade (por exemplo, a LGPD)
- C. O público pode incluir menores de idade
- D. Ainda não definido
- X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
