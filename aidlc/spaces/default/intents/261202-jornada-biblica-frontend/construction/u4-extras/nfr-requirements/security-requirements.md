# Requisitos de Segurança — u4-extras

Base: `requirements` (NFR5), `functional-spec` de u4-extras, `contract-summary` (contratos 1, 2 e 4) e os requisitos de segurança da u1-conta, que valem para todo o site. O perfil é a única tela desta parte que mostra dado pessoal (nome e e-mail). Não houve pergunta a você.

## Sessão, token e dado pessoal (NFR5)

| ID | Requisito | Como verificar |
|---|---|---|
| NFR5.1 | Nome, e-mail e pontuação ficam só na memória da tela: nada é gravado no navegador, escrito em `console` nem posto no endereço, e as chamadas com login não usam o cache HTTP (`cache: 'no-store'` no ApiClient) | Teste: depois de abrir o perfil, o armazenamento só tem o token; nenhum `console` com os dados; a chamada com login sai com `no-store` |
| NFR5.2 | O perfil usa o ApiClient com `auth: true`; os arquivos novos desta parte (em `src/account/` e `src/bible/`, fora os testes) não mencionam `sessionStore`, `localStorage` nem `sessionStorage` | Teste de leitura desses arquivos |
| NFR5.3 | O versículo é pedido sem token, mesmo com a sessão ativa | Teste do cabeçalho da chamada |
| NFR5.4 | Token recusado no perfil encerra a sessão, leva a Entrar e volta a `/perfil` depois do login, sem erro próprio da tela | Teste com 401 e com "erro no token" |
| NFR5.5 | Valem sem mudança a recusa de outra origem e a exigência de HTTPS no site publicado | Cobertura herdada da u1-conta |
| NFR5.6 | Texto do versículo, referência, nome e e-mail são exibidos como texto, nunca como código | Teste com marcação (`<b>x</b>`) aparecendo literal |
| NFR5.7 | Nenhum recurso externo novo; a política de conteúdo não muda | `check:build` |
| NFR5.8 | Nenhuma dependência nova | O arquivo de travamento não muda |
| NFR5.9 | A tela do perfil mostra apenas `name`, `email` e `score`; outros campos que a API devolva são descartados | Teste com campo extra na resposta |

## Ameaças consideradas

| Ameaça | Resposta |
|---|---|
| Marcação executável em texto da API (inclui o nome digitado no cadastro) | NFR5.6 e a política de conteúdo |
| Dado pessoal ficar no computador depois de sair | NFR5.1; o perfil é pedido de novo a cada visita |
| Ver o perfil de outra pessoa | A API devolve o perfil do dono do token; o front-end não envia identificador |
| Vazamento do token | NFR5.2, NFR5.3 |

## Pontos em aberto

- Permissão para publicar o texto bíblico (vale também para o versículo do dia).
