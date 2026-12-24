// Último capítulo aberto, para o "Continuar lendo" da página inicial. Fica só neste navegador e
// não diz quem leu: guarda o livro e o capítulo, nada mais. Funciona com e sem login.
export const LEITURA_KEY = 'jb.leitura';

const valida = (leitura) =>
  typeof leitura?.livro === 'string' &&
  leitura.livro !== '' &&
  leitura.livro.length <= 100 &&
  Number.isSafeInteger(leitura.capitulo) &&
  leitura.capitulo > 0;

/** Guarda o capítulo. Se o navegador recusar, a leitura segue igual, só sem o atalho. */
export function guardarLeitura({ livro, capitulo }) {
  try {
    window.localStorage.setItem(LEITURA_KEY, JSON.stringify({ livro, capitulo }));
  } catch {
    // Armazenamento cheio ou bloqueado: o atalho é um conforto, não vale um aviso.
  }
}

/** @returns {{livro: string, capitulo: number} | null} */
export function lerLeitura() {
  try {
    const leitura = JSON.parse(window.localStorage.getItem(LEITURA_KEY));
    return valida(leitura) ? { livro: leitura.livro, capitulo: leitura.capitulo } : null;
  } catch {
    return null;
  }
}
