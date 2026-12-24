// Livro e capítulo abertos vivem só no endereço da página: /biblia/<livro>/<capítulo> (Q1).
// O endereço é entrada de fora (NFR5.9): este arquivo é o único lugar que o interpreta.

const CHAPTER_PATTERN = /^[1-9][0-9]*$/;
const NO_CHOICE = Object.freeze({ livro: null, capitulo: null });

function decodeSegment(segment) {
  try {
    // Uma barra vinda de `%2F` volta a ser `%2F`: só o separador do caminho pode ser `/`.
    return decodeURIComponent(segment).replaceAll('/', '%2F');
  } catch {
    // `%` solto ou sequência malformada: o trecho vale como veio, sem lançar erro (NFR5.9).
    return segment;
  }
}

/**
 * Restante do caminho depois de `/biblia`, com cada trecho decodificado UMA vez e `%2F` mantido
 * como texto `%2F`.
 *
 * Desvio do desenho (security-design, NFR5.9): o desenho previa `useParams()['*']`, mas o
 * React Router 7 devolve o curinga com `%2F` já trocado por `/`, o que torna "A%2FB" (um livro)
 * e "A/B" (livro e capítulo) indistinguíveis. Por isso a área lê o caminho bruto
 * (`useLocation().pathname`) e passa por aqui.
 *
 * @param {string} pathname caminho como está no endereço (ainda codificado)
 * @returns {string}
 */
export function restanteDoCaminho(pathname) {
  const resto = pathname.replace(/^\/biblia(?:\/|$)/i, '');
  return resto.split('/').map(decodeSegment).join('/');
}

/**
 * Lê livro e capítulo do restante do caminho depois de `/biblia`.
 *
 * `restante` já vem decodificado uma vez, com `%2F` mantido como texto (veja
 * `restanteDoCaminho`). Por isso esta função NÃO decodifica de novo (decodificar duas vezes
 * quebraria nomes com `%25`): só separa os trechos e troca `%2F` por `/` no nome do livro.
 *
 * @param {string | undefined} restante
 * @returns {{livro: string | null, capitulo: number | null}}
 */
export function lerLocalizacaoBiblia(restante) {
  if (typeof restante !== 'string') return { ...NO_CHOICE };
  const partes = restante.split('/');
  // Uma barra no fim (`/biblia/Gênesis/`) não cria um trecho a mais.
  if (partes.length > 1 && partes[partes.length - 1] === '') partes.pop();
  if (partes.length > 2) return { ...NO_CHOICE };

  const livro = partes[0].replaceAll('%2F', '/');
  if (livro === '') return { ...NO_CHOICE };

  let capitulo = null;
  const texto = partes[1];
  if (texto !== undefined && CHAPTER_PATTERN.test(texto) && Number.isSafeInteger(Number(texto))) {
    capitulo = Number(texto);
  }
  return { livro, capitulo };
}

/**
 * Monta o endereço de um livro (e, se vier, de um capítulo). O nome do livro é codificado, para
 * que `/`, `?`, `#` e `%` no nome não mudem o caminho.
 * @param {string | null} [livro]
 * @param {number | null} [capitulo]
 */
export function linkBiblia(livro, capitulo) {
  if (!livro) return '/biblia';
  const base = `/biblia/${encodeURIComponent(livro)}`;
  return capitulo === null || capitulo === undefined ? base : `${base}/${capitulo}`;
}

/**
 * Capítulos vizinhos pela posição na lista da API (e não por `n - 1` e `n + 1`), para tolerar
 * lacunas. `null` nas pontas, com um só capítulo e quando o capítulo não está na lista.
 * @param {number[]} capitulos lista ordenada e sem repetidos
 * @param {number | null} capituloAtual
 * @returns {{anterior: number | null, proximo: number | null}}
 */
export function vizinhosDoCapitulo(capitulos, capituloAtual) {
  const posicao = capitulos.indexOf(capituloAtual);
  if (posicao === -1) return { anterior: null, proximo: null };
  return {
    anterior: posicao > 0 ? capitulos[posicao - 1] : null,
    proximo: posicao < capitulos.length - 1 ? capitulos[posicao + 1] : null,
  };
}
