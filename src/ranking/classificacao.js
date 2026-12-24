// Regras do ranking, sem tela nem API.

export const LIMITE = 50;

/**
 * Ordena por pontos e numera. Quem empata divide a mesma posição (1º, 2º, 2º, 4º).
 * @param {{id: string, nome: string, pontos: number}[]} pessoas
 */
export function classificar(pessoas) {
  const ordenadas = [...pessoas].sort((a, b) => b.pontos - a.pontos);
  let posicao = 0;
  return ordenadas.map((pessoa, i) => {
    if (i === 0 || pessoa.pontos !== ordenadas[i - 1].pontos) posicao = i + 1;
    return { ...pessoa, posicao };
  });
}

/**
 * As primeiras pessoas e, quando quem está logada ficou fora delas, também a sua linha.
 * @returns {{linhas: object[], minhaLinhaFora: object | null}}
 */
export function montarRanking(pessoas, meuId, limite = LIMITE) {
  const todas = classificar(pessoas).map((p) => ({ ...p, voce: p.id === meuId }));
  return {
    linhas: todas.slice(0, limite),
    minhaLinhaFora: todas.slice(limite).find((p) => p.voce) ?? null,
  };
}

/**
 * Onde a pessoa está e quanto falta para o próximo lugar.
 * @returns {{posicao: number, total: number, proxima: {posicao: number, pontos: number, faltam: number} | null} | null}
 *   `null` quando a pessoa não está na lista; `proxima` é `null` para quem está em primeiro.
 */
export function minhaSituacao(pessoas, meuId) {
  const todas = classificar(pessoas);
  const eu = todas.find((p) => p.id === meuId);
  if (!eu) return null;
  const acima = todas.findLast((p) => p.pontos > eu.pontos);
  return {
    posicao: eu.posicao,
    total: todas.length,
    proxima: acima
      ? { posicao: acima.posicao, pontos: acima.pontos, faltam: acima.pontos - eu.pontos }
      : null,
  };
}
