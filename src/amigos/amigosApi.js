// Adaptador das amizades. Só saem daqui os campos que a tela usa.
const unexpected = () => ({ ok: false, kind: 'unexpected' });
const texto = (valor) => typeof valor === 'string' && valor !== '';

const pessoaValida = (p) => texto(p?._id) && texto(p.name);
const pessoa = (p) => ({
  id: p._id,
  nome: p.name,
  pontos: Number.isInteger(p.score) ? p.score : 0,
});
const relacoes = (lista) =>
  lista
    .filter((r) => texto(r?._id) && pessoaValida(r.pessoa))
    .map((r) => ({ id: r._id, pessoa: pessoa(r.pessoa) }));

/** GET /friends: amigos, pedidos recebidos e pedidos enviados. */
export async function carregarAmigos(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/friends', auth: true, onState });
  if (!result.ok) return result;
  const { amigos, recebidos, enviados } = result.data ?? {};
  if (![amigos, recebidos, enviados].every(Array.isArray)) return unexpected();
  return {
    ok: true,
    data: {
      amigos: relacoes(amigos),
      recebidos: relacoes(recebidos),
      enviados: relacoes(enviados),
    },
  };
}

/** GET /users/search: até 20 pessoas com esse nome. */
export async function buscarPessoas(apiClient, nome) {
  const path = `/users/search?name=${encodeURIComponent(nome)}`;
  const result = await apiClient.request({ path, auth: true });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return unexpected();
  return { ok: true, data: result.data.filter(pessoaValida).map(pessoa) };
}

const relacao = (method) => (apiClient, id) =>
  apiClient.request({ method, path: `/socialnetwork?id=${encodeURIComponent(id)}`, auth: true });

export const aceitarPedido = relacao('PUT');
/** Recusa, cancela o pedido ou desfaz a amizade. */
export const removerRelacao = relacao('DELETE');

export const pedirAmizade = (apiClient, friendid) =>
  apiClient.request({ method: 'POST', path: '/socialnetwork', body: { friendid }, auth: true });
