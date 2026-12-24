// Aparência escolhida pela pessoa: a do aparelho, clara ou escura. Fica só neste navegador.
export const APARENCIA_KEY = 'jb.aparencia';
export const APARENCIAS = ['automatica', 'claro', 'escuro'];

export function lerAparencia() {
  try {
    const guardada = window.localStorage.getItem(APARENCIA_KEY);
    return APARENCIAS.includes(guardada) ? guardada : 'automatica';
  } catch {
    return 'automatica';
  }
}

/** Escreve a escolha no <html>, onde cores.css a lê, e na cor da barra do navegador. */
export function aplicarAparencia(aparencia) {
  const raiz = document.documentElement;
  if (aparencia === 'automatica') delete raiz.dataset.aparencia;
  else raiz.dataset.aparencia = aparencia;

  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    // `media` original: guardado na primeira troca, para "Automática" voltar a ele.
    meta.dataset.modo ??= meta.getAttribute('media').includes('dark') ? 'escuro' : 'claro';
    const doAparelho = `(prefers-color-scheme: ${meta.dataset.modo === 'escuro' ? 'dark' : 'light'})`;
    const escolhida = meta.dataset.modo === aparencia ? 'all' : 'not all';
    meta.setAttribute('media', aparencia === 'automatica' ? doAparelho : escolhida);
  }
}

export function guardarAparencia(aparencia) {
  aplicarAparencia(aparencia);
  try {
    window.localStorage.setItem(APARENCIA_KEY, aparencia);
  } catch {
    // Armazenamento bloqueado: a escolha vale até fechar a página.
  }
}
