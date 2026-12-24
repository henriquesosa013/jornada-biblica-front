/** 95000 vira "1 min 35 s". */
export function duracao(ms) {
  const segundos = Math.round(ms / 1000);
  const minutos = Math.floor(segundos / 60);
  return minutos > 0 ? `${minutos} min ${segundos % 60} s` : `${segundos} s`;
}

export const acertosDe = (total) => (total === 1 ? '1 acerto' : `${total} acertos`);

export const RESULTADOS = {
  vitoria: 'Você venceu!',
  derrota: 'Você perdeu.',
  empate: 'Empate.',
  'sem-resultado': 'Sem resultado: ninguém terminou a tempo.',
};

/** Por que o resultado foi esse, quando os números sozinhos não explicam. */
export function explicacao(batalha) {
  const { resultado, porPrazo, acertos, adversarioAcertos } = batalha;
  if (porPrazo && resultado === 'vitoria') return 'A outra pessoa não terminou em 3 dias.';
  if (porPrazo && resultado === 'derrota') return 'Você não terminou em 3 dias.';
  if (!porPrazo && acertos === adversarioAcertos && resultado !== 'empate') {
    return 'Mesmo número de acertos: venceu quem foi mais rápido.';
  }
  return null;
}
