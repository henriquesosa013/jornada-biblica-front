// Adaptador das três chamadas de leitura da Bíblia (contrato 2). Fica entre a área e o ApiClient e
// devolve o mesmo formato dele: `{ok: true, data}` ou `{ok: false, kind}`.
//
// Regras que moram aqui (performance-design, "Adaptador das três chamadas"):
//  - as chamadas são abertas: sem `auth`, o token de quem está logada nunca sai (NFR5.3);
//  - a consulta é montada por URLSearchParams, nunca por concatenação de texto (NFR5.9);
//  - um item fora do formato esperado faz o resultado inteiro valer `unexpected`, em vez de
//    mostrar texto pela metade;
//  - a ordenação e a redução de capítulos repetidos acontecem uma vez, quando a resposta chega.
// O texto do versículo e o nome do livro nunca são alterados (NFR5.6, AC2.1.3).

const UNEXPECTED = Object.freeze({ ok: false, kind: 'unexpected' });

const unexpected = () => ({ ...UNEXPECTED });

function query(params) {
  return new URLSearchParams(params).toString();
}

function isVerse(item) {
  return (
    typeof item === 'object' &&
    item !== null &&
    Number.isInteger(item.versiculo) &&
    typeof item.texto === 'string'
  );
}

/**
 * GET /bible/books: livros na ordem em que a API devolve (Q2).
 * @returns {Promise<{ok: true, data: string[]} | {ok: false, kind: string}>}
 */
export async function carregarLivros(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/bible/books', onState });
  if (!result.ok) return result;
  const { data } = result;
  if (!Array.isArray(data) || !data.every((item) => typeof item === 'string')) {
    return unexpected();
  }
  return { ok: true, data };
}

/**
 * GET /bible/chapters?book=<livro>: capítulos em ordem numérica, sem repetidos.
 * @returns {Promise<{ok: true, data: number[]} | {ok: false, kind: string}>}
 */
export async function carregarCapitulos(apiClient, livro, { onState } = {}) {
  const path = `/bible/chapters?${query({ book: livro })}`;
  const result = await apiClient.request({ path, onState });
  if (!result.ok) return result;
  const { data } = result;
  if (!Array.isArray(data) || !data.every((item) => Number.isInteger(item))) {
    return unexpected();
  }
  return { ok: true, data: [...new Set(data)].sort((a, b) => a - b) };
}

/**
 * GET /bible/verses?book=<livro>&chapter=<n>: versículos em ordem numérica. Repetidos ficam.
 * @returns {Promise<{ok: true, data: {versiculo: number, texto: string}[]} | {ok: false, kind: string}>}
 */
export async function carregarVersiculos(apiClient, livro, capitulo, { onState } = {}) {
  const path = `/bible/verses?${query({ book: livro, chapter: String(capitulo) })}`;
  const result = await apiClient.request({ path, onState });
  if (!result.ok) return result;
  const { data } = result;
  if (!Array.isArray(data) || !data.every(isVerse)) return unexpected();
  // Só `versiculo` e `texto` são usados: livro e capítulo vêm do endereço (functional-spec).
  const verses = data.map(({ versiculo, texto }) => ({ versiculo, texto }));
  return { ok: true, data: verses.sort((a, b) => a.versiculo - b.versiculo) };
}
