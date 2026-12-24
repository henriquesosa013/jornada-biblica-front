// Adaptador do ranking. Devolve o mesmo formato do ApiClient: `{ok: true, data}` ou
// `{ok: false, kind}`. Só saem daqui os campos que a tela usa; o resto da resposta é descartado.

const unexpected = () => ({ ok: false, kind: 'unexpected' });
const idValido = (id) => typeof id === 'string' && id !== '';

/**
 * GET /ranking: todas as pessoas com a sua pontuação.
 * Um registro estragado não derruba a lista; se nenhum servir, vale `unexpected`.
 * @returns {Promise<{ok: true, data: {id: string, nome: string, pontos: number}[]} | {ok: false, kind: string}>}
 */
export async function carregarRanking(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/ranking', auth: true, onState });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return unexpected();
  const pessoas = result.data
    .filter((p) => idValido(p?._id) && typeof p.name === 'string' && Number.isInteger(p.score ?? 0))
    .map((p) => ({ id: p._id, nome: p.name, pontos: p.score ?? 0 }));
  if (result.data.length > 0 && pessoas.length === 0) return unexpected();
  return { ok: true, data: pessoas };
}

/** GET /users/me: só o identificador de quem está logada, para achar a linha dela no ranking. */
export async function carregarMeuId(apiClient) {
  const result = await apiClient.request({ path: '/users/me', auth: true });
  if (!result.ok) return result;
  const id = result.data?._id;
  return idValido(id) ? { ok: true, data: id } : unexpected();
}
