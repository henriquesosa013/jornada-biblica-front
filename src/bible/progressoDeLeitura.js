// Capítulos que a pessoa disse que leu e os dias seguidos de leitura. Fica só neste navegador, com e
// sem login. Abrir um capítulo não conta: quem diz que leu é a pessoa.
export const PROGRESSO_KEY = 'jb.progresso';

const vazio = () => ({ livros: {}, seguidos: 0, ultimoDia: null });
const inteiro = (n) => Number.isSafeInteger(n) && n > 0;

// Dia do aparelho, e não o de Londres: à noite, no Brasil, o dia em UTC já é o seguinte.
const doisDigitos = (n) => String(n).padStart(2, '0');
const dia = (data) =>
  `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
const vespera = (data) => dia(new Date(data.getFullYear(), data.getMonth(), data.getDate() - 1));

/** @returns {{livros: Record<string, {total: number, lidos: number[]}>, seguidos: number, ultimoDia: string | null}} */
export function lerProgresso() {
  try {
    const guardado = JSON.parse(window.localStorage.getItem(PROGRESSO_KEY));
    const livros = Object.entries(guardado?.livros ?? {}).filter(
      ([, livro]) => inteiro(livro?.total) && Array.isArray(livro.lidos),
    );
    return {
      livros: Object.fromEntries(
        livros.map(([nome, { total, lidos }]) => [nome, { total, lidos: lidos.filter(inteiro) }]),
      ),
      seguidos: inteiro(guardado?.seguidos) ? guardado.seguidos : 0,
      ultimoDia: typeof guardado?.ultimoDia === 'string' ? guardado.ultimoDia : null,
    };
  } catch {
    return vazio();
  }
}

/**
 * Marca ou desmarca um capítulo como lido.
 * @returns {{progresso: object, salvou: boolean}} `salvou: false` quando o navegador recusa gravar
 */
export function marcarCapitulo({ livro, capitulo, total }, lido, hoje = new Date()) {
  const antes = lerProgresso();
  const lidos = (antes.livros[livro]?.lidos ?? []).filter((n) => n !== capitulo);
  if (lido) lidos.push(capitulo);
  const progresso = {
    ...antes,
    livros: { ...antes.livros, [livro]: { total, lidos: lidos.sort((a, b) => a - b) } },
  };
  if (lidos.length === 0) delete progresso.livros[livro];
  if (lido && antes.ultimoDia !== dia(hoje)) {
    progresso.seguidos = antes.ultimoDia === vespera(hoje) ? antes.seguidos + 1 : 1;
    progresso.ultimoDia = dia(hoje);
  }
  try {
    window.localStorage.setItem(PROGRESSO_KEY, JSON.stringify(progresso));
    return { progresso, salvou: true };
  } catch {
    return { progresso: antes, salvou: false };
  }
}

/** Total de capítulos lidos e dias seguidos (0 se a pessoa pulou um dia). */
export function resumoDaLeitura({ livros, seguidos, ultimoDia }, hoje = new Date()) {
  return {
    capitulos: Object.values(livros).reduce((soma, { lidos }) => soma + lidos.length, 0),
    dias: ultimoDia === dia(hoje) || ultimoDia === vespera(hoje) ? seguidos : 0,
  };
}
