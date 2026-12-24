// Versículos que a pessoa marcou com cor ou guardou. Ficam só neste navegador, com e sem login.
export const VERSICULOS_KEY = 'jb.versiculos';
export const CORES = [
  { id: 'amarelo', nome: 'Amarelo' },
  { id: 'verde', nome: 'Verde' },
  { id: 'rosa', nome: 'Rosa' },
  { id: 'azul', nome: 'Azul' },
];

const inteiro = (n) => Number.isSafeInteger(n) && n > 0;
const valido = (v) =>
  typeof v?.livro === 'string' &&
  v.livro !== '' &&
  inteiro(v.capitulo) &&
  inteiro(v.versiculo) &&
  typeof v.texto === 'string' &&
  (v.cor === null || CORES.some(({ id }) => id === v.cor)) &&
  typeof v.guardado === 'boolean';

export const mesmoVersiculo = (a, b) =>
  a.livro === b.livro && a.capitulo === b.capitulo && a.versiculo === b.versiculo;

/** @returns {{livro, capitulo, versiculo, texto, cor: string | null, guardado: boolean}[]} do mais novo ao mais antigo */
export function lerVersiculos() {
  try {
    const lista = JSON.parse(window.localStorage.getItem(VERSICULOS_KEY));
    return Array.isArray(lista) ? lista.filter(valido) : [];
  } catch {
    return [];
  }
}

/**
 * Muda a cor ou o "guardado" de um versículo. Sem cor e sem estar guardado, ele sai da lista.
 * @returns {{lista: object[], salvou: boolean}} `salvou: false` quando o navegador recusa gravar
 */
export function mudarVersiculo({ livro, capitulo, versiculo, texto }, mudanca) {
  const lista = lerVersiculos();
  const alvo = { livro, capitulo, versiculo, texto };
  const posicao = lista.findIndex((v) => mesmoVersiculo(v, alvo));
  const novo = { cor: null, guardado: false, ...lista[posicao], ...alvo, ...mudanca };
  const fica = novo.cor !== null || novo.guardado;
  // Quem já estava na lista continua no mesmo lugar; quem chega entra no começo.
  const nova =
    posicao === -1
      ? [...(fica ? [novo] : []), ...lista]
      : lista.flatMap((v, i) => (i !== posicao ? [v] : fica ? [novo] : []));
  try {
    window.localStorage.setItem(VERSICULOS_KEY, JSON.stringify(nova));
    return { lista: nova, salvou: true };
  } catch {
    return { lista, salvou: false };
  }
}
