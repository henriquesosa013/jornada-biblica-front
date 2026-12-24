import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { API, QUIZ_QUESTIONS, server } from '../test/server.js';
import { carregarRodada, enviarResposta, lerPontuacao } from './quizApi.js';

const UNEXPECTED = { ok: false, kind: 'unexpected' };

function cliente() {
  const sessionStore = createSessionStore();
  sessionStore.start('token-da-pessoa');
  return createApiClient({ baseUrl: API, sessionStore });
}

const perguntas = (corpo) =>
  server.use(http.get(`${API}/questions`, () => HttpResponse.json(corpo)));
const retorno = (corpo, init) =>
  server.use(http.post(`${API}/questions/answer`, () => HttpResponse.json(corpo, init)));
const perfil = (corpo) => server.use(http.get(`${API}/users/me`, () => HttpResponse.json(corpo)));

const enviar = () =>
  enviarResposta(cliente(), { questionid: 'q1', answer: 0 }, { alternativas: 4 });

describe('quizApi', () => {
  it('perguntas válidas ficam na ordem recebida e só com os campos usados', async () => {
    const result = await carregarRodada(cliente());

    expect(result).toEqual({
      ok: true,
      data: QUIZ_QUESTIONS.map(({ _id, question, answers }) => ({ _id, question, answers })),
    });
  });

  it('descarta repetidas pelo identificador antes de limitar a 3; lista vazia continua vazia', async () => {
    const item = (id) => ({ _id: id, question: `Pergunta ${id}`, answers: ['a', 'b'] });
    perguntas([item('1'), item('1'), item('2'), item('3'), item('4')]);
    const result = await carregarRodada(cliente());
    expect(result.data.map(({ _id }) => _id)).toEqual(['1', '2', '3']);

    perguntas([]);
    expect(await carregarRodada(cliente())).toEqual({ ok: true, data: [] });
  });

  it('corpo nulo ou pergunta fora do formato faz a resposta inteira valer unexpected', async () => {
    const boa = QUIZ_QUESTIONS[0];
    const corpos = [
      null,
      { questions: [] },
      [boa, null],
      [{ ...boa, _id: '' }],
      [{ ...boa, question: undefined }],
      [{ ...boa, answers: ['só uma'] }],
      [{ ...boa, answers: ['a', 2] }],
      [{ ...boa, answers: ['a', ''] }],
      [{ ...boa, answers: 'a,b' }],
    ];
    for (const corpo of corpos) {
      perguntas(corpo);
      expect(await carregarRodada(cliente())).toEqual(UNEXPECTED);
    }
  });

  it('resposta certa e errada devolvem acertou e o índice da certa', async () => {
    retorno({ iscorrect: true, correctAnswer: 0 });
    expect(await enviar()).toEqual({ ok: true, data: { acertou: true, certa: 0 } });

    retorno({ iscorrect: false, correctAnswer: 3 });
    expect(await enviar()).toEqual({ ok: true, data: { acertou: false, certa: 3 } });
  });

  it('certa ausente, não inteira ou fora das alternativas vira null', async () => {
    for (const correctAnswer of [undefined, null, '1', 1.5, -1, 4]) {
      retorno({ iscorrect: false, correctAnswer });
      expect(await enviar()).toEqual({ ok: true, data: { acertou: false, certa: null } });
    }
  });

  it('sem iscorrect booleano é unexpected; "já respondida" vem do ApiClient', async () => {
    for (const corpo of [null, {}, { iscorrect: 'true' }]) {
      retorno(corpo);
      expect(await enviar()).toEqual(UNEXPECTED);
    }

    retorno({ erro: 'você já respondeu essa pergunta' }, { status: 400 });
    expect(await enviar()).toEqual({ ok: false, kind: 'already-answered' });
  });

  it('a pontuação devolve só o score inteiro; fora disso é unexpected', async () => {
    expect(await lerPontuacao(cliente())).toEqual({ ok: true, data: { score: 12 } });

    for (const corpo of [null, {}, { score: '12' }, { score: 1.5 }]) {
      perfil(corpo);
      expect(await lerPontuacao(cliente())).toEqual(UNEXPECTED);
    }
  });

  it('as três chamadas levam o token e o envio leva só questionid e answer', async () => {
    const vistas = [];
    let corpo;
    const registrar = ({ request }) => vistas.push(request.headers.get('authorization'));
    server.use(
      http.get(`${API}/questions`, (info) => {
        registrar(info);
        return HttpResponse.json([]);
      }),
      http.post(`${API}/questions/answer`, async (info) => {
        registrar(info);
        corpo = await info.request.json();
        return HttpResponse.json({ iscorrect: true });
      }),
      http.get(`${API}/users/me`, (info) => {
        registrar(info);
        return HttpResponse.json({ score: 1 });
      }),
    );
    const apiClient = cliente();

    await carregarRodada(apiClient);
    await enviarResposta(
      apiClient,
      { questionid: 'q9', answer: 2, extra: 'não vai' },
      { alternativas: 4 },
    );
    await lerPontuacao(apiClient);

    expect(vistas).toEqual(Array(3).fill('Bearer token-da-pessoa'));
    expect(corpo).toEqual({ questionid: 'q9', answer: 2 });
  });
});
