// Tamanho da letra da leitura, escolhido pela pessoa. Fica só neste navegador.
export const LETRA_KEY = 'jb.letra';
export const MAIOR_LETRA = 4;
const PADRAO = 1;

export function lerLetra() {
  try {
    const guardada = window.localStorage.getItem(LETRA_KEY);
    return /^[0-4]$/.test(guardada) ? Number(guardada) : PADRAO;
  } catch {
    return PADRAO;
  }
}

export function guardarLetra(tamanho) {
  try {
    window.localStorage.setItem(LETRA_KEY, String(tamanho));
  } catch {
    // Armazenamento bloqueado: o tamanho vale até fechar a página.
  }
}
