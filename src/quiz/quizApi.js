// Adaptador das três chamadas do quiz (contratos 1 e 3). É o único lugar que interpreta as
// respostas e devolve o mesmo formato do ApiClient: `{ok: true, data}` ou `{ok: false, kind}`.
//
// Regras que moram aqui (security-design, "Entrada e saída de dados"):
//  - as três chamadas levam o token (`auth: true`), que só o ApiClient vê (NFR5.3);
//  - corpo nulo ou fora do formato vale `unexpected`, em vez de mostrar texto pela metade;
//  - só os campos que a tela mostra ou envia saem daqui (nome e e-mail de `/users/me` não saem).

const MAX_PERGUNTAS = 3;

const unexpected = () => ({ ok: false, kind: 'unexpected' });

const isText = (value) => typeof value === 'string' && value !== '';

function isPergunta(item) {
  return (
    typeof item === 'object' &&
    item !== null &&
    isText(item._id) &&
    isText(item.question) &&
    Array.isArray(item.answers) &&
    item.answers.length >= 2 &&
    item.answers.every(isText)
  );
}

/**
 * GET /questions: até 3 perguntas, sem repetidas (pelo identificador), na ordem recebida.
 * @returns {Promise<{ok: true, data: {_id: string, question: string, answers: string[]}[]} | {ok: false, kind: string}>}
 */
export async function carregarRodada(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/questions', auth: true, onState });
  if (!result.ok) return result;
  const { data } = result;
  if (!Array.isArray(data) || !data.every(isPergunta)) return unexpected();

  const porId = new Map();
  for (const { _id, question, answers } of data) {
    if (!porId.has(_id)) porId.set(_id, { _id, question, answers });
  }
  return { ok: true, data: [...porId.values()].slice(0, MAX_PERGUNTAS) };
}

/**
 * POST /questions/answer. `certa` só vem quando a API manda um índice que existe nas alternativas;
 * fora disso é `null` e nenhuma alternativa é marcada como certa.
 * @param {object} apiClient
 * @param {{questionid: string, answer: number}} resposta
 * @param {{alternativas: number, onState?: (state: 'loading' | 'slow') => void}} opcoes
 * @returns {Promise<{ok: true, data: {acertou: boolean, certa: number | null}} | {ok: false, kind: string}>}
 */
export async function enviarResposta(apiClient, { questionid, answer }, { alternativas, onState }) {
  const result = await apiClient.request({
    method: 'POST',
    path: '/questions/answer',
    body: { questionid, answer },
    auth: true,
    onState,
  });
  if (!result.ok) return result;
  const { data } = result;
  if (typeof data?.iscorrect !== 'boolean') return unexpected();

  const { correctAnswer } = data;
  const certaValida =
    Number.isInteger(correctAnswer) && correctAnswer >= 0 && correctAnswer < alternativas;
  return {
    ok: true,
    data: { acertou: data.iscorrect, certa: certaValida ? correctAnswer : null },
  };
}

/**
 * GET /users/me: só a pontuação total.
 * @returns {Promise<{ok: true, data: {score: number}} | {ok: false, kind: string}>}
 */
export async function lerPontuacao(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/users/me', auth: true, onState });
  if (!result.ok) return result;
  const score = result.data?.score;
  if (!Number.isInteger(score)) return unexpected();
  return { ok: true, data: { score } };
}
