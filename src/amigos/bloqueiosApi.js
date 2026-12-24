// Adaptador dos bloqueios entre pessoas.
const texto = (valor) => typeof valor === 'string' && valor !== '';

/** GET /blocks: quem a pessoa bloqueou. */
export async function carregarBloqueados(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/blocks', auth: true, onState });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return { ok: false, kind: 'unexpected' };
  return {
    ok: true,
    data: result.data
      .filter((p) => texto(p?._id) && texto(p.name))
      .map((p) => ({ id: p._id, nome: p.name })),
  };
}

/** Os dois deixam de se ver; a amizade e as batalhas abertas acabam. */
export const bloquear = (apiClient, userid) =>
  apiClient.request({ method: 'POST', path: '/blocks', body: { userid }, auth: true });

export const desbloquear = (apiClient, userid) =>
  apiClient.request({
    method: 'DELETE',
    path: `/blocks?userid=${encodeURIComponent(userid)}`,
    auth: true,
  });
