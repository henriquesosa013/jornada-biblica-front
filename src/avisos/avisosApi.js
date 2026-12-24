// Adaptador dos avisos. Só saem daqui os campos que a tela usa.
const texto = (valor) => typeof valor === 'string' && valor !== '';

/** GET /notifications: os 50 mais novos, os gerais e os que são só da pessoa. */
export async function carregarAvisos(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/notifications', auth: true, onState });
  if (!result.ok) return result;
  if (!Array.isArray(result.data)) return { ok: false, kind: 'unexpected' };
  const avisos = result.data
    .filter((a) => texto(a?._id) && texto(a.title))
    .map((a) => ({
      id: a._id,
      tipo: a.tipo,
      titulo: a.title,
      texto: texto(a.description) ? a.description : '',
      data: a.createdAt,
      novo: a.novo === true,
    }));
  return { ok: true, data: avisos };
}

/** GET /notifications/unread: avisos novos e, para quem administra, o que espera no Painel. */
export async function carregarMenu(apiClient) {
  const result = await apiClient.request({ path: '/notifications/unread', auth: true });
  if (!result.ok) return result;
  const { total, admin, pendencias } = result.data ?? {};
  if (!Number.isInteger(total)) return { ok: false, kind: 'unexpected' };
  return {
    ok: true,
    data: {
      novos: total,
      admin: admin === true,
      pendencias: Number.isInteger(pendencias) ? pendencias : 0,
    },
  };
}

export const marcarVistos = (apiClient, ate) =>
  apiClient.request({ method: 'PUT', path: '/notifications/seen', body: { ate }, auth: true });

/** Só administrador. */
export const avisarTodos = (apiClient, { titulo, texto: description }) =>
  apiClient.request({
    method: 'POST',
    path: '/notifications',
    body: { title: titulo, description },
    auth: true,
  });

/** Só administrador, e só avisos gerais. */
export const apagarAviso = (apiClient, id) =>
  apiClient.request({
    method: 'DELETE',
    path: `/notifications?id=${encodeURIComponent(id)}`,
    auth: true,
  });
