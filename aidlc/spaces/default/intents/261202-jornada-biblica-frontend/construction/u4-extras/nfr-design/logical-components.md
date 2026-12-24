# Componentes Lógicos — u4-extras

Base: `performance-design`, `security-design`, `functional-spec`, `tech-stack-decisions`. Tudo roda no navegador.

## Inventário

| Componente lógico | Onde | Padrões de NFR |
|---|---|---|
| `VersiculoDoDia.jsx` (cartão e proteção própria) | `src/bible/` | NFR1.1 a NFR1.4, NFR4.3, NFR5.6 |
| `versiculoApi.js` | `src/bible/` | NFR5.3, NFR5.6 |
| `Perfil.jsx` | `src/account/` | NFR1.1 a NFR1.3, NFR4.2, NFR4.3, NFR5.1, NFR5.4 |
| `perfilApi.js` | `src/account/` | NFR5.1, NFR5.9 |
| `apiClient.js` (só `no-store`) | `src/shared/` | NFR5.1 |
| Registro de áreas e página inicial | `src/app/` | encaixes |
| API (`/bible/verseday`, `/users/me`) | fora desta parte | respostas, CORS |

## Domínios de falha e raio de impacto

| Falha | Alcance | Resposta |
|---|---|---|
| Versículo falha, demora ou vem fora do formato | só o cartão | lugar vazio |
| Erro de desenho no cartão | só o cartão | proteção própria, sem mensagem |
| Perfil falha | só a tela Perfil | erro com "Tentar de novo" |
| Token recusado | a sessão | base leva a Entrar |

## Recursos compartilhados

- ApiClient, componentes de estado, tema e registro de áreas são da u1-conta.
- `src/test/server.js` ganha a resposta padrão do versículo.
