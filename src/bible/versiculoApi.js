// Adaptador do versículo do dia (contrato 2). Fica entre o cartão e o ApiClient e devolve o mesmo
// formato dele: `{ok: true, data}` ou `{ok: false, kind}`.
//
// Regras que moram aqui (security-design, "Entrada e saída de dados"):
//  - a chamada é aberta: sem `auth`, o token de quem está logada nunca sai (NFR5.3);
//  - corpo nulo, lista ou campo fora do formato vale `unexpected`, em vez de mostrar texto pela
//    metade (NFR5.6). O texto e o nome do livro não são alterados.

const unexpected = () => ({ ok: false, kind: 'unexpected' });

const isText = (value) => typeof value === 'string' && value !== '';

const isPositiveInteger = (value) => Number.isInteger(value) && value > 0;

/**
 * GET /bible/verseday: a API sorteia um versículo a cada chamada.
 * @returns {Promise<{ok: true, data: {book: string, chapter: number, versiculo: number, texto: string}} | {ok: false, kind: string}>}
 */
export async function carregarVersiculoDoDia(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/bible/verseday', onState });
  if (!result.ok) return result;
  const { book, chapter, versiculo, texto } = result.data ?? {};
  if (
    !isText(book) ||
    !isText(texto) ||
    !isPositiveInteger(chapter) ||
    !isPositiveInteger(versiculo)
  ) {
    return unexpected();
  }
  return { ok: true, data: { book, chapter, versiculo, texto } };
}
