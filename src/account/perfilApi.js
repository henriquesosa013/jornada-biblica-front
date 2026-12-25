// Adaptador do próprio perfil (contrato 1). Devolve o mesmo formato do ApiClient:
// `{ok: true, data}` ou `{ok: false, kind}`.
//
// Regras que moram aqui (security-design):
//  - a chamada leva o token (`auth: true`), que só o ApiClient vê (NFR5.1, NFR5.3);
//  - só `name`, `email` e `score` saem daqui: qualquer outro campo da resposta é descartado
//    (NFR5.9);
//  - corpo nulo ou fora do formato vale `unexpected`.

const unexpected = () => ({ ok: false, kind: 'unexpected' });

/**
 * DELETE /users/me: apaga a conta e tudo o que é da pessoa. `kind` em caso de recusa:
 * `bad-credentials` (senha errada) ou `limit` (muitas tentativas).
 */
export const apagarConta = (apiClient, password) =>
  apiClient.request({ method: 'DELETE', path: '/users/me', body: { password }, auth: true });

/**
 * GET /users/me: nome, e-mail e pontuação de quem está logada.
 * @returns {Promise<{ok: true, data: {name: string, email: string, score: number}} | {ok: false, kind: string}>}
 */
export async function carregarPerfil(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/users/me', auth: true, onState });
  if (!result.ok) return result;
  const { name, email, score } = result.data ?? {};
  if (typeof name !== 'string' || typeof email !== 'string' || !Number.isInteger(score)) {
    return unexpected();
  }
  return { ok: true, data: { name, email, score } };
}
