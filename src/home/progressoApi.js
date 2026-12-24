import { minhaSituacao } from '../ranking/classificacao.js';
import { carregarRanking } from '../ranking/rankingApi.js';

// Adaptador do "Seu progresso": junta quem é a pessoa (/users/me) com o ranking. Só saem daqui o
// primeiro nome, os pontos e a posição.

const unexpected = () => ({ ok: false, kind: 'unexpected' });

/**
 * Sem o ranking, os pontos aparecem mesmo assim: `situacao` fica `null`.
 * @returns {Promise<{ok: true, data: {nome: string, pontos: number, situacao: object | null}} | {ok: false, kind: string}>}
 */
export async function carregarProgresso(apiClient, { onState } = {}) {
  const [eu, ranking] = await Promise.all([
    apiClient.request({ path: '/users/me', auth: true, onState }),
    carregarRanking(apiClient),
  ]);
  if (!eu.ok) return eu;
  const { _id, name, score } = eu.data ?? {};
  if (typeof name !== 'string' || !Number.isInteger(score)) return unexpected();
  return {
    ok: true,
    data: {
      nome: name.trim().split(/\s+/)[0],
      pontos: score,
      situacao: ranking.ok ? minhaSituacao(ranking.data, _id) : null,
    },
  };
}
