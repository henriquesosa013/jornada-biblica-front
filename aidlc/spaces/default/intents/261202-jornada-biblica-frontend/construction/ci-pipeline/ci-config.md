# Configuração de CI

Base: `ci-pipeline-questions.md` (Q1: GitHub Actions; Q2: falha para a publicação), `code-summary.md` das quatro partes, `build-and-test-summary.md`, `test-results.md` e o `cicd-pipeline.md` de u1-conta.

## Como funciona

```
sua máquina                      GitHub                        Vercel
git push -> npm run verify  -->  master  --> GitHub Actions: npm ci -> npm run verify (avisa)
(recusa o envio se falhar)               --> Vercel: npm ci -> npm run verify -> npm run build:publish -> site
                                             (se falhar, fica no ar a versão anterior)
```

As três verificações rodam o mesmo comando. O GitHub Actions e a Vercel começam ao mesmo tempo e não esperam um pelo outro: quem segura a publicação é a verificação dentro da Vercel.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `.github/workflows/verify.yml` | novo; roda `npm ci` e `npm run verify` a cada envio para `master`, ou à mão pelo botão "Run workflow" |
| `vercel.json` | nova linha `buildCommand`: `npm run verify && npm run build:publish` |
| `.githooks/pre-push` | só o comentário mudou; o gancho segue igual |

## Escolhas

| Escolha | Motivo |
|---|---|
| Node.js lido do `package.json` (24.x) | uma versão só, em um lugar só |
| `npm ci` com cache do npm | instala exatamente o `package-lock.json`, mais rápido a partir da segunda vez |
| Permissão só de leitura; sem segredos | a verificação não publica nem altera o repositório |
| Ações do GitHub fixadas pelo commit (`checkout` 7.0.1, `setup-node` 7.2.0) | ninguém troca o conteúdo de uma versão já publicada; para atualizar, troque o código e o comentário |
| Um envio novo cancela a verificação do anterior; limite de 10 minutos | não gasta a cota à toa |
| Sem repositório de artefatos | a Vercel guarda cada versão publicada |

O `buildCommand` do `vercel.json` vale no lugar do comando `npm run build:publish` previsto em `infrastructure-specification.md` e em `cicd-pipeline.md` de u1-conta, e no lugar do que estiver no painel da Vercel.

## O que foi conferido

| Conferência | Resultado |
|---|---|
| `npm run verify && npm run build:publish` com `CI=1` e um endereço `https://` de exemplo, no Windows | saída 0; 270 testes; 99,11% de linhas |
| `buildCommand` contra o esquema oficial da Vercel | 39 caracteres; o limite é 256 |
| Opções usadas nas duas ações, nas versões fixadas | existem |
| Pacotes nativos para Linux no `package-lock.json` | presentes |
| Maiúsculas e minúsculas em 168 importações (o Linux diferencia) | todas corretas |

**Não conferido:** nada disto rodou ainda no GitHub nem na Vercel, porque o repositório não tem endereço remoto. A primeira execução em Linux será no primeiro envio.

## Para começar a valer

1. Criar o repositório no GitHub e enviar o ramo `master`.
2. Na aba Actions, conferir se `verify` passou.
3. Criar o projeto na Vercel com `VITE_API_URL` em `https://`, como descreve `infrastructure-specification.md` de u1-conta.
4. Conferir se o envio publicou sozinho (NFR8) e se recarregar `/entrar` funciona no endereço público (NFR8.1).

## Voltar atrás

- **Site com problema:** no painel da Vercel, voltar para a versão anterior; ou `git revert` e enviar de novo.
- **Publicação presa por uma vulnerabilidade nova em dependência:** atualizar a dependência. Não baixe o nível da auditoria para passar.
- **Desfazer a verificação na Vercel:** trocar `buildCommand` por `npm run build:publish`.

## Risco conhecido: fim de linha no Windows

O Prettier exige fim de linha `LF`, e o Git desta máquina converte para `CRLF` ao baixar arquivos (`core.autocrlf=true`). Numa cópia nova do repositório no Windows, `npm run verify` deve falhar no estilo e o gancho recusará o envio. A correção é uma linha no `.gitattributes`, `* text=auto eol=lf`. Ela não foi feita porque muda como o Git trata todos os arquivos do repositório, e isso é decisão sua; GitHub Actions e Vercel, em Linux, não são afetados.
