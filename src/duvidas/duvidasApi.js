// Adaptador das dúvidas. Só saem daqui os campos que a tela usa.
const texto = (valor) => typeof valor === 'string' && valor !== '';

const ler = (path) =>
  async function carregar(apiClient, { onState } = {}) {
    const result = await apiClient.request({ path, auth: true, onState });
    if (!result.ok) return result;
    if (!Array.isArray(result.data)) return { ok: false, kind: 'unexpected' };
    const duvidas = result.data
      .filter((d) => texto(d?._id) && texto(d.title))
      .map((d) => ({
        id: d._id,
        titulo: d.title,
        texto: texto(d.description) ? d.description : '',
        resposta: texto(d.answer) ? d.answer : null,
        autor: texto(d.autor) ? d.autor : 'Pessoa que saiu',
        data: d.createdAt,
      }));
    return { ok: true, data: duvidas };
  };

export const carregarMinhas = ler('/fac');
/** Só administrador. */
export const carregarTodas = ler('/fac/submites');

export const enviarDuvida = (apiClient, { titulo, texto: description }) =>
  apiClient.request({
    method: 'POST',
    path: '/fac',
    body: { title: titulo, description },
    auth: true,
  });

/** Só administrador. */
export const responderDuvida = (apiClient, id, answer) =>
  apiClient.request({
    method: 'PUT',
    path: `/fac/answer?id=${encodeURIComponent(id)}`,
    body: { answer },
    auth: true,
  });
