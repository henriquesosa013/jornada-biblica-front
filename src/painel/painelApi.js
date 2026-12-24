// Adaptador do painel. Todas as rotas exigem administrador; quem confere é a API.
const unexpected = () => ({ ok: false, kind: 'unexpected' });
const texto = (valor) => typeof valor === 'string' && valor !== '';
const numero = (valor) => (Number.isFinite(valor) ? valor : 0);
const consulta = (valores) => new URLSearchParams(valores).toString();

const NUMEROS = [
  'pessoas',
  'novas',
  'suspensas',
  'respostas',
  'perguntas',
  'publicacoes',
  'batalhas',
  'denuncias',
  'duvidas',
];

export async function carregarResumo(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/admin/summary', auth: true, onState });
  if (!result.ok) return result;
  return {
    ok: true,
    data: Object.fromEntries(NUMEROS.map((nome) => [nome, numero(result.data?.[nome])])),
  };
}

export async function carregarDenuncias(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/admin/reports', auth: true, onState });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return unexpected();
  return {
    ok: true,
    data: result.data
      .filter((d) => texto(d?.post))
      .map((d) => ({
        id: d.post,
        texto: d.texto,
        total: numero(d.total),
        motivos: Object.entries(d.motivos ?? {}),
        existe: d.existe === true,
        escondida: d.escondida === true,
        foto: /^[\w-]+\.(jpg|png|webp)$/.test(d.photo ?? '')
          ? apiClient.urlDe(`/feed/photo/${d.photo}`)
          : null,
        autor: d.autor && {
          id: d.autor._id,
          nome: d.autor.name,
          suspensa: d.autor.suspensa === true,
          admin: d.autor.isadm === true,
        },
      })),
  };
}

export const manterPublicacao = (apiClient, id) =>
  apiClient.request({
    method: 'PUT',
    path: `/admin/reports/keep?${consulta({ post: id })}`,
    auth: true,
  });

export const suspender = (apiClient, id, suspensa) =>
  apiClient.request({
    method: 'PUT',
    path: `/admin/users/suspend?${consulta({ id })}`,
    body: { suspensa },
    auth: true,
  });

const lerPagina = (rota, lerItem) =>
  async function carregar(apiClient, { onState, ...filtros } = {}) {
    const path = `${rota}?${consulta(filtros)}`;
    const result = await apiClient.request({ path, auth: true, onState });
    if (!result.ok) return result;
    if (!Array.isArray(result.data?.itens)) return unexpected();
    const { itens, total, pagina, paginas } = result.data;
    return {
      ok: true,
      data: {
        itens: itens.filter((i) => texto(i?._id)).map(lerItem),
        total: numero(total),
        pagina: numero(pagina),
        paginas: numero(paginas),
      },
    };
  };

export const carregarPessoas = lerPagina('/admin/users', (p) => ({
  id: p._id,
  nome: p.name,
  email: p.email,
  pontos: numero(p.score),
  admin: p.isadm === true,
  suspensa: p.suspensa === true,
  desde: p.createdAt,
}));

export const carregarPerguntas = lerPagina('/admin/questions', (p) => ({
  id: p._id,
  question: p.question,
  answers: Array.isArray(p.answers) ? p.answers : [],
  correctAnswer: p.correctAnswer,
  level: p.level,
  book: p.book,
  chapter: p.chapter,
  verseStart: p.verseStart,
}));

/** Cria, ou corrige quando há `id`. */
export const salvarPergunta = (apiClient, id, pergunta) =>
  apiClient.request({
    method: id ? 'PUT' : 'POST',
    path: id ? `/admin/questions?${consulta({ id })}` : '/admin/questions',
    body: pergunta,
    auth: true,
  });

export const apagarPergunta = (apiClient, id) =>
  apiClient.request({
    method: 'DELETE',
    path: `/admin/questions?${consulta({ id })}`,
    auth: true,
  });
