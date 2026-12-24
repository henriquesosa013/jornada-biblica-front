import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';
import { duracao, explicacao } from './textos.js';

const PRAZO = new Date(Date.now() + 50 * 60 * 60 * 1000).toISOString();
const batalha = (id, resto) => ({
  _id: id,
  adversario: 'Beto',
  fuiDesafiado: true,
  situacao: 'jogar',
  resultado: null,
  motivo: null,
  podeRecusar: true,
  total: 2,
  respondidas: 0,
  acertos: 0,
  tempoMs: 0,
  adversarioAcertos: null,
  adversarioTempoMs: null,
  expiresAt: PRAZO,
  ...resto,
});
const encerrada = (id, resto) =>
  batalha(id, {
    situacao: 'encerrada',
    motivo: 'completa',
    podeRecusar: false,
    respondidas: 2,
    acertos: 1,
    tempoMs: 95000,
    adversarioAcertos: 1,
    adversarioTempoMs: 30000,
    ...resto,
  });
const listar = (batalhas, placar = { vitorias: 3, empates: 1, derrotas: 2 }) =>
  server.use(http.get(`${API}/battles`, () => HttpResponse.json({ placar, batalhas })));

describe('Batalhas', () => {
  it('separa por situação e mostra o placar', async () => {
    listar([
      batalha('b1'),
      batalha('b2', { respondidas: 1, podeRecusar: false }),
      batalha('b3', { situacao: 'esperando', podeRecusar: false }),
      encerrada('b4', { resultado: 'vitoria', acertos: 2 }),
      encerrada('b5', { resultado: 'sem-resultado' }),
    ]);
    renderApp({ route: '/batalhas', signedIn: true });
    expect(await screen.findByTestId('placar')).toHaveTextContent('Vitórias3Empates1Derrotas2');
    expect(screen.getAllByTestId('jogar').map((b) => b.textContent)).toEqual([
      'Jogar',
      'Continuar',
    ]);
    expect(screen.getByText('Desafiou você. Tem 2 dias.')).toBeInTheDocument();
    expect(screen.getByText('Você parou na pergunta 2. Tem 2 dias.')).toBeInTheDocument();
    expect(screen.getByTestId('batalha-esperando')).toHaveTextContent('A outra pessoa tem 2 dias.');
    expect(screen.getByText('Você venceu! 2 a 1')).toBeInTheDocument();
    expect(screen.getByText('Sem resultado: ninguém terminou a tempo.')).toBeInTheDocument();
    expect(screen.getByTestId('menu-feed')).toHaveAttribute('aria-current', 'page');
  });

  it('recusa um desafio, e avisa se ele já tinha começado', async () => {
    listar([batalha('b1')]);
    server.use(
      http.delete(`${API}/battles/b1`, () => new HttpResponse(null, { status: 409 }), {
        once: true,
      }),
      http.delete(`${API}/battles/b1`, () => {
        listar([]);
        return HttpResponse.json({});
      }),
    );
    const { user } = renderApp({ route: '/batalhas', signedIn: true });
    const recusar = async () => {
      await user.click(await screen.findByTestId('recusar-batalha'));
      await user.click(screen.getByRole('button', { name: 'Sim, recusar' }));
    };
    await recusar();
    expect(await screen.findByText('Essa batalha já começou.')).toBeInTheDocument();
    await recusar();
    expect(await screen.findByText('Nenhuma batalha ainda.')).toBeInTheDocument();
  });
});

describe('uma batalha', () => {
  let posicao;
  let enviadas;
  let restaMs;
  beforeEach(() => {
    posicao = 0;
    enviadas = [];
    restaMs = 120000;
    listar([batalha('b1')]);
    server.use(
      http.post(`${API}/battles/b1/next`, () =>
        HttpResponse.json({
          batalha: batalha('b1', { respondidas: posicao }),
          atual: {
            posicao,
            restaMs,
            pergunta: { question: `Pergunta ${posicao}`, answers: ['A', 'B'] },
          },
        }),
      ),
      http.post(`${API}/battles/b1/answer`, async ({ request }) => {
        const corpo = await request.json();
        enviadas.push(corpo);
        posicao += 1;
        const fim = posicao === 2;
        return HttpResponse.json({
          iscorrect: corpo.answer === 0,
          correctAnswer: 0,
          esgotou: corpo.answer === null,
          batalha: fim
            ? encerrada('b1', { resultado: 'derrota' })
            : batalha('b1', { respondidas: posicao }),
        });
      }),
    );
  });
  afterEach(() => vi.useRealTimers());

  const abrir = () => renderApp({ route: '/batalhas/b1', signedIn: true });

  it('joga do começo ao resultado, com o motivo do desempate', async () => {
    const { user } = abrir();
    expect(await screen.findByText(/Batalha com Beto/)).toBeInTheDocument();
    expect(screen.queryByTestId('relogio')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('comecar'));

    expect(await screen.findByTestId('relogio')).toHaveTextContent('Tempo: 2:00');
    expect(screen.getByTestId('quiz-posicao')).toHaveFocus();
    await user.click(screen.getByTestId('quiz-alternativa-0'));
    await user.click(screen.getByTestId('quiz-acao'));
    expect(await screen.findByText('Certo!')).toBeInTheDocument();
    expect(screen.queryByTestId('relogio')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('quiz-acao'));
    expect(await screen.findByText('Pergunta 1')).toBeInTheDocument();
    await user.click(screen.getByTestId('quiz-alternativa-1'));
    await user.click(screen.getByTestId('quiz-acao'));
    expect(await screen.findByText(/A resposta certa é: A/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver resultado' }));

    expect(await screen.findByText('Você perdeu.')).toHaveFocus();
    expect(screen.getByText(/venceu quem foi mais rápido/)).toBeInTheDocument();
    expect(screen.getByText('1 acerto em 1 min 35 s')).toBeInTheDocument();
    expect(screen.getByText('1 acerto em 30 s')).toBeInTheDocument();
    expect(enviadas).toEqual([
      { posicao: 0, answer: 0 },
      { posicao: 1, answer: 1 },
    ]);
  });

  it.each([
    ['sem escolha, envia vazio', null],
    ['com uma alternativa marcada, envia a marcada', 1],
  ])('quando o tempo acaba %s', async (_, escolha) => {
    restaMs = 700;
    const { user } = abrir();
    await user.click(await screen.findByTestId('comecar'));
    await screen.findByTestId('relogio');
    if (escolha !== null) fireEvent.click(screen.getByTestId(`quiz-alternativa-${escolha}`));
    expect(await screen.findByTestId('quiz-caixa', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(enviadas).toEqual([{ posicao: 0, answer: escolha }]);
    if (escolha === null) expect(screen.getByText('O tempo acabou.')).toBeInTheDocument();
  });

  it('falha no envio guarda a escolha para tentar de novo', async () => {
    server.use(
      http.post(`${API}/battles/b1/answer`, () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    );
    const { user } = abrir();
    await user.click(await screen.findByTestId('comecar'));
    await user.click(await screen.findByTestId('quiz-alternativa-0'));
    await user.click(screen.getByTestId('quiz-acao'));
    await user.click(await screen.findByTestId('tentar-de-novo'));
    expect(await screen.findByText('Certo!')).toBeInTheDocument();
    expect(enviadas).toEqual([{ posicao: 0, answer: 0 }]);
  });

  it('respondida em outra aba: segue para a pergunta que a API indicar', async () => {
    server.use(
      http.post(`${API}/battles/b1/answer`, () => {
        posicao = 1;
        return new HttpResponse(null, { status: 409 });
      }),
    );
    const { user } = abrir();
    await user.click(await screen.findByTestId('comecar'));
    await user.click(await screen.findByTestId('quiz-alternativa-0'));
    await user.click(screen.getByTestId('quiz-acao'));
    expect(await screen.findByText('Pergunta 1')).toBeInTheDocument();
    expect(screen.getByTestId('quiz-alternativa-0')).not.toBeChecked();
  });

  it('avisa se não conseguir abrir a pergunta', async () => {
    server.use(http.post(`${API}/battles/b1/next`, () => new HttpResponse(null, { status: 500 })));
    const { user } = abrir();
    await user.click(await screen.findByTestId('comecar'));
    expect(await screen.findByText(/Não foi possível abrir a pergunta/)).toBeInTheDocument();
  });

  it('quem terminou antes vê que falta a outra pessoa', async () => {
    listar([batalha('b1', { situacao: 'esperando', respondidas: 2, acertos: 2, tempoMs: 5000 })]);
    abrir();
    expect(await screen.findByText('Pronto! Você terminou.')).toBeInTheDocument();
    expect(screen.getByText(/Ainda não terminou/)).toBeInTheDocument();
    await waitFor(() => act(() => Promise.resolve()));
  });
});

it('textos do resultado', () => {
  expect(duracao(59400)).toBe('59 s');
  expect(duracao(120000)).toBe('2 min 0 s');
  const b = { acertos: 1, adversarioAcertos: 0 };
  expect(explicacao({ ...b, porPrazo: true, resultado: 'vitoria' })).toMatch(/não terminou/);
  expect(explicacao({ ...b, porPrazo: true, resultado: 'derrota' })).toMatch(/Você não terminou/);
  expect(explicacao({ ...b, porPrazo: false, resultado: 'vitoria' })).toBeNull();
});
