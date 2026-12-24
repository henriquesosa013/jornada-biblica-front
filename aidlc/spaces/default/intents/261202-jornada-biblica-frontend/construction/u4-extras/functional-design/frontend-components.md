# Componentes de Tela — u4-extras

Base: `functional-spec.md`, `components` (BibleArea, AccountArea), `mockups` (T1 e T9), `interaction-spec` e a base da u1-conta (ApiClient, componentes de estado, registro de áreas, página inicial).

## Hierarquia

```
Página inicial (u1-conta)
  |-- título, texto e botões (sem mudança)
  |-- Lugar reservado -> Cartão do versículo (área da Bíblia)

Área Perfil (rota /perfil, protegida)
  |-- Título "Perfil"
  |-- EstadoDaChamada (carregando, demora, erro)
        |-- Lista "Nome", "E-mail", "Pontuação"
```

## Componentes

### Cartão do versículo
- **Onde**: código na área da Bíblia; a página inicial o coloca no lugar reservado.
- **Entradas**: o ApiClient da base.
- **Conteúdo**: título de seção "Um versículo para você", o texto em citação e a referência "<livro> <capítulo>:<número>".
- **Estados**: pendente (nada), carregando, demora, pronto, ausente (nada).
- **Acessibilidade**: o lugar do cartão é uma região `aria-live="polite"` sempre presente, e tanto o carregando quanto o cartão pronto entram dentro dela, sem mover o foco; o texto entra como texto, nunca como código. O cartão não usa o estado de erro do `EstadoDaChamada`: na falha o lugar fica vazio.
- **Isolamento**: o cartão tem uma proteção de erro própria que, num erro de desenho, não mostra nada, para não derrubar a página inicial (AC4.1.2).

### Área Perfil
- **Onde**: código na área de conta.
- **Entradas**: o ApiClient da base; a rota já é protegida.
- **Conteúdo**: título "Perfil" (focável por programa) e uma lista de descrição com os três campos.
- **Estados**: carregando, demora, erro com "Tentar de novo", pronto.
- **Acessibilidade**: pares rótulo e valor em lista de descrição; foco no título depois de "Tentar de novo".

## Integração com a API

| Ação | Chamada | Resultado tratado |
|---|---|---|
| Abrir a página inicial | `GET /bible/verseday` | pronto, `unavailable`, `unexpected` |
| Abrir o Perfil e "Tentar de novo" | `GET /users/me` (com login) | pronto, `unavailable`, `unexpected`, `session-expired` |

## Pontos de encaixe

- O registro de áreas ganha a entrada "Perfil" (`/perfil`, com login), depois do Quiz.
- A página inicial troca o lugar reservado pelo cartão.

## Acessibilidade e responsividade

- Layout de computador a partir de 1024 px, sem rolagem horizontal; limite de 1140 px do tema.
- Contraste de pelo menos 4,5:1 e foco visível, pelo tema da u1-conta.
