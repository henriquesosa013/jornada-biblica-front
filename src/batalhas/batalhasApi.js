// Adaptador das batalhas. Só saem daqui os campos que a tela usa.
const unexpected = () => ({ ok: false, kind: 'unexpected' });
const texto = (valor) => typeof valor === 'string' && valor !== '';
const numero = (valor) => (Number.isFinite(valor) ? valor : 0);

const SITUACOES = ['jogar', 'esperando', 'encerrada'];

function lerBatalha(b) {
  if (!texto(b?._id) || !SITUACOES.includes(b.situacao)) return null;
  return {
    id: b._id,
    adversario: texto(b.adversario) ? b.adversario : 'Pessoa que saiu',
    fuiDesafiado: b.fuiDesafiado === true,
    situacao: b.situacao,
    resultado: b.resultado ?? null,
    porPrazo: b.motivo === 'prazo',
    podeRecusar: b.podeRecusar === true,
    total: numero(b.total),
    respondidas: numero(b.respondidas),
    acertos: numero(b.acertos),
    tempoMs: numero(b.tempoMs),
    adversarioAcertos: numero(b.adversarioAcertos),
    adversarioTempoMs: numero(b.adversarioTempoMs),
    prazo: b.expiresAt,
  };
}

const caminho = (id, fim = '') => `/battles/${encodeURIComponent(id)}${fim}`;

/** GET /battles: placar da pessoa e as batalhas dela. */
export async function carregarBatalhas(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/battles', auth: true, onState });
  if (!result.ok) return result;
  const { placar, batalhas } = result.data ?? {};
  if (!Array.isArray(batalhas)) return unexpected();
  return {
    ok: true,
    data: {
      placar: {
        vitorias: numero(placar?.vitorias),
        empates: numero(placar?.empates),
        derrotas: numero(placar?.derrotas),
      },
      batalhas: batalhas.map(lerBatalha).filter(Boolean),
    },
  };
}

/** POST /battles: desafia um amigo. `conflict` quando já há uma batalha aberta com ele. */
export async function desafiar(apiClient, friendid) {
  const result = await apiClient.request({
    method: 'POST',
    path: '/battles',
    body: { friendid },
    auth: true,
  });
  if (!result.ok) return result;
  const batalha = lerBatalha(result.data);
  return batalha ? { ok: true, data: batalha } : unexpected();
}

export const recusarBatalha = (apiClient, id) =>
  apiClient.request({ method: 'DELETE', path: caminho(id), auth: true });

/** Abre a próxima pergunta: o relógio de 2 minutos começa (ou continua) na API. */
export async function proximaPergunta(apiClient, id, { onState } = {}) {
  const result = await apiClient.request({
    method: 'POST',
    path: caminho(id, '/next'),
    auth: true,
    onState,
  });
  if (!result.ok) return result;
  const batalha = lerBatalha(result.data?.batalha);
  if (!batalha) return unexpected();
  const { atual } = result.data;
  if (!atual) return { ok: true, data: { batalha, atual: null } };
  const { question, answers } = atual.pergunta ?? {};
  if (!texto(question) || !Array.isArray(answers) || !answers.every(texto)) return unexpected();
  return {
    ok: true,
    data: {
      batalha,
      atual: {
        posicao: numero(atual.posicao),
        restaMs: numero(atual.restaMs),
        pergunta: { _id: `${id}-${atual.posicao}`, question, answers },
      },
    },
  };
}

/** Envia a resposta; `answer` null quando o tempo acabou sem escolha. */
export async function responderBatalha(apiClient, id, { posicao, answer }, { onState } = {}) {
  const result = await apiClient.request({
    method: 'POST',
    path: caminho(id, '/answer'),
    body: { posicao, answer },
    auth: true,
    onState,
  });
  if (!result.ok) return result;
  const { iscorrect, correctAnswer, esgotou } = result.data ?? {};
  const batalha = lerBatalha(result.data?.batalha);
  if (typeof iscorrect !== 'boolean' || !batalha) return unexpected();
  return {
    ok: true,
    data: {
      acertou: iscorrect,
      certa: Number.isInteger(correctAnswer) ? correctAnswer : null,
      esgotou: esgotou === true,
      batalha,
    },
  };
}
