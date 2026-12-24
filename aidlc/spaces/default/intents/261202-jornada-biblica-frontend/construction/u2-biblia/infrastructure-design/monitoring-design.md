# Desenho de Monitoramento — u2-biblia

Base: `monitoring-design` da u1-conta (site estático, sem coleta de dados de uso, sem serviço de terceiros), `performance-design` e `security-design` desta parte. Esta parte não muda nada do que já existe; só acrescenta itens ao que se confere à mão.

## Princípios

- Os mesmos da u1-conta: sem analytics, sem rastreador e sem registro de erro enviado para fora. O que se observa é a publicação e o comportamento no navegador.
- Falhas das três chamadas já aparecem na tela da pessoa, por coluna (`unavailable` e `unexpected`), com "Tentar de novo".

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Resultado da construção a cada integração | Painel e e-mail da Vercel (herdado) | Construção com sucesso | Uma falha deixa a versão anterior no ar |
| Abertura da Bíblia contra a API local ou publicada | Verificação manual no ponto de verificação | Livros, capítulos e versículos aparecem sem erro | Confirma CORS e o contrato 2 |
| Ordem dos livros | Verificação manual com a API local | Os livros na ordem tradicional (de Gênesis a Apocalipse) | Confirma a suposição do desenho funcional (Q2); se falhar, a correção é uma mudança posterior |
| Troca de capítulo | Verificação manual | Anterior e próximo mudam o capítulo; ficam desativados nas pontas; o foco vai para o cabeçalho | NFR4.2 |
| Violações da política de conteúdo | Console do navegador, à mão, contra o resultado da construção (`npm run build` seguido de `npx vite preview --port 5173 --strictPort`, ou o site publicado); no servidor de desenvolvimento (`npm run dev`) a política não existe e o teste passaria sem provar nada | Zero violações na tela da Bíblia | Confirma que a marca "✓" e o estilo da área não pedem nada fora da política (NFR5.7) |
| Funcionamento nos três navegadores e a 1024 px | Verificação manual | Percurso completo sem rolagem horizontal e com rolagem dentro das colunas | NFR2.1, NFR3.1 |
| Contraste (NFR4.1) | Lighthouse, categoria Acessibilidade, e a conta de contraste dos botões desativados | Sem falha de contraste; razão de 5,9:1 nos desativados | O Lighthouse ignora controles desativados; por isso a conta está no desenho |

## Alerts

Os mesmos da u1-conta (falha de construção, limite do plano). Esta parte não acrescenta alerta: não há comportamento de servidor a vigiar.

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Disponibilidade da leitura da Bíblia | Nenhum SLO formal: não há requisito de disponibilidade; depende do site e da API. Meta informal: a lista de livros e um capítulo abrem quando você os testa | n/a |

## Verificação pós-publicação (manual)

Acrescenta estes itens ao roteiro da u1-conta, na primeira publicação que inclui a Bíblia:

1. Abrir `https://<projeto>.vercel.app/biblia` em janela anônima, sem login: os livros carregam.
2. Escolher um livro com espaço no nome (por exemplo, "1 Samuel") e um capítulo: o endereço fica codificado (`/biblia/1%20Samuel/3`) e o texto aparece.
3. Recarregar a página nesse endereço: abre o mesmo capítulo (reescrita de rotas e cache).
4. Voltar no navegador: volta à escolha anterior.
5. Abrir `/biblia/Gênesis/abc`: a tela não quebra, a coluna Capítulos mostra os capítulos de Gênesis e a coluna Texto mostra "Escolha um capítulo.", sem chamada de versículos. Abrir `/biblia/livro-que-nao-existe`: a coluna Capítulos mostra "Nenhum capítulo encontrado para este livro." e a coluna Texto mostra "Escolha um capítulo.".
6. Conferir no console: sem violação de política de conteúdo e sem erro de CORS.

## Logs & Tracing

Sem mudança: logs de construção na Vercel; sem logs de execução de servidor; o console do navegador para quem testa.

## Em aberto

- O mesmo da u1-conta: registro de erros do navegador fora do escopo por enquanto.
