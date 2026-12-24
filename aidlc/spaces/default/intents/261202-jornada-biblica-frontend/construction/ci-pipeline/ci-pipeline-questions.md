# Perguntas de CI Pipeline

Já está decidido e não volta como pergunta:

- **Ramos:** um único ramo, `master`; cada parte entra como um commit só, sem revisão por terceiros (`team.md`, Way of Working).
- **O que precisa passar:** `npm run verify` inteiro, com pelo menos 80% de linhas cobertas (`team.md`, Testing Posture; `build-and-test-summary.md`).
- **Publicação e artefatos:** a Vercel constrói e guarda cada versão publicada; não há repositório de artefatos (`cicd-pipeline.md` de u1-conta).

Hoje o `verify` só roda na sua máquina, pelo gancho de `git push`. O repositório ainda não tem endereço remoto.

## Q1. Onde a verificação automática deve rodar?

Contexto: o gancho local pode ser pulado com `--no-verify` e não vale em outra máquina que não o tenha ativado. A regra da equipe pede testes automáticos antes de integrar.

- A. GitHub Actions, a cada envio para `master`, além do gancho local. Gratuito em repositório público, com cota mensal em repositório privado. Começa a rodar quando o repositório estiver no GitHub.
- B. Só o gancho local, como hoje. Nenhum arquivo novo.
- X. Other (please specify)

[Answer]: A. GitHub Actions, a cada envio para `master`, além do gancho local.

## Q2. Se a verificação falhar no servidor, a publicação deve parar?

Contexto: a Vercel publica a cada envio para `master`, sem esperar o GitHub Actions. Hoje ela roda só `build:publish`, que não executa os testes.

- A. Sim. A Vercel roda o `verify` antes de construir, e uma falha mantém no ar a versão anterior. Cada publicação demora um pouco mais, e uma vulnerabilidade alta recém-descoberta em uma dependência também segura a publicação.
- B. Não. A falha só avisa, e o site é publicado mesmo assim.
- X. Other (please specify)

[Answer]: A. Sim. A Vercel roda o `verify` antes de construir, e uma falha mantém no ar a versão anterior.
