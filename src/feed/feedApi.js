// Adaptador do feed. Só saem daqui os campos que a tela usa.
const unexpected = () => ({ ok: false, kind: 'unexpected' });
const texto = (valor) => typeof valor === 'string' && valor !== '';
const NOME_DE_FOTO = /^[\w-]+\.(jpg|png|webp)$/;

export const POR_PAGINA = 20;

/** GET /feed: as publicações mais novas, ou as anteriores a `antes`. */
export async function carregarFeed(apiClient, { antes, onState } = {}) {
  const path = antes ? `/feed?antes=${encodeURIComponent(antes)}` : '/feed';
  const result = await apiClient.request({ path, auth: true, onState });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return unexpected();
  const publicacoes = result.data
    .filter((p) => texto(p?._id) && texto(p.description))
    .map((p) => ({
      id: p._id,
      texto: p.description,
      autor: texto(p.autor) ? p.autor : 'Pessoa que saiu',
      data: p.createdAt,
      autorId: texto(p.autorId) ? p.autorId : null,
      minha: p.meu === true,
      emAnalise: p.emAnalise === true,
      foto: NOME_DE_FOTO.test(p.photo ?? '') ? apiClient.urlDe(`/feed/photo/${p.photo}`) : null,
    }));
  return { ok: true, data: { publicacoes, temMais: result.data.length >= POR_PAGINA } };
}

/** Envia a foto (se houver) e depois a publicação. */
export async function publicar(apiClient, { texto: description, foto }) {
  let photo;
  if (foto) {
    const corpo = new FormData();
    corpo.append('file', foto, 'foto.jpg');
    const envio = await apiClient.request({
      method: 'POST',
      path: '/upload-feed',
      body: corpo,
      auth: true,
    });
    if (envio.kind === 'limit') return { ok: false, kind: 'photo-limit' };
    if (!envio.ok) return envio;
    photo = envio.data?.filename;
    if (!texto(photo)) return unexpected();
  }
  return apiClient.request({
    method: 'POST',
    path: '/feed',
    body: { description, photo },
    auth: true,
  });
}

/** Quem denuncia deixa de ver a publicação. `motivo`: uma chave de MOTIVOS. */
export const denunciar = (apiClient, id, motivo) =>
  apiClient.request({
    method: 'POST',
    path: `/feed/report?id=${encodeURIComponent(id)}`,
    body: { motivo },
    auth: true,
  });

export const apagarPublicacao = (apiClient, id) =>
  apiClient.request({ method: 'DELETE', path: `/feed?id=${encodeURIComponent(id)}`, auth: true });
