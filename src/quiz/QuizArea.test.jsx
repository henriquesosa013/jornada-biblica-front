// Falhas, demora e foco da área do Quiz.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '../shared/services.jsx';
import { ERROR_TEXT, SLOW_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import { renderApp } from '../test/renderApp.jsx';
import { API, QUIZ_QUESTIONS, server } from '../test/server.js';
import QuizArea from './QuizArea.jsx';

afterEach(() => {
  vi.useRealTimers();
});

const botao = () => screen.getByTestId('quiz-acao');
const radio = (nome) => screen.getByRole('radio', { name: new RegExp(nome) });
const titulo = () => screen.getByRole('heading', { name: 'Quiz', level: 1 });
const posicao = () => screen.getByTestId('quiz-posicao');
const avancarRelogio = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const nuncaResponde = () => new Promise(() => {});

const abrir = async () => {
  const utils = renderApp({ route: '/quiz', signedIn: true });
  await screen.findByTestId('quiz-pergunta');
  return utils;
};

describe('QuizArea: falhas e foco', () => {
  it('erro ao carregar: "Tentar de novo" leva o foco ao título "Quiz" e depois à pergunta 1', async () => {
    let chamadas = 0;
    let soltar;
    server.use(
      http.get(`${API}/questions`, async () => {
        chamadas += 1;
        if (chamadas === 1) return new HttpResponse(null, { status: 500 });
        await new Promise((resolve) => {
          soltar = resolve;
        });
        return HttpResponse.json(QUIZ_QUESTIONS);
      }),
    );
    const { user } = renderApp({ route: '/quiz', signedIn: true });
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    // Abrir a tela não move o foco.
    expect(document.body).toHaveFocus();

    await user.click(screen.getByTestId('tentar-de-novo'));

    expect(titulo()).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await waitFor(() => expect(soltar).toBeDefined());
    soltar();
    await screen.findByTestId('quiz-pergunta');
    expect(posicao()).toHaveFocus();
  });

  it('carregar a rodada: "Carregando…" em 1 s, demora aos 5 s e erro aos 60 s', async () => {
    vi.useFakeTimers();
    server.use(http.get(`${API}/questions`, nuncaResponde));
    renderApp({ route: '/quiz', signedIn: true });

    await avancarRelogio(900);
    expect(screen.queryByTestId('estado-carregando')).not.toBeInTheDocument();
    await avancarRelogio(300);
    expect(screen.getByTestId('estado-carregando')).toBeInTheDocument();
    await avancarRelogio(4000);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();
    await avancarRelogio(55000);
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(screen.getByTestId('tentar-de-novo')).toBeInTheDocument();
  });

  it('envio demorado: sem segundo "Carregando…", demora abaixo do botão e erro aos 60 s', async () => {
    server.use(http.post(`${API}/questions/answer`, nuncaResponde));
    await abrir();
    fireEvent.click(radio('Noé'));
    vi.useFakeTimers();
    fireEvent.click(botao());

    expect(screen.getByTestId('quiz-enviando')).toBeInTheDocument();
    await avancarRelogio(1200);
    expect(screen.queryByTestId('estado-carregando')).not.toBeInTheDocument();
    expect(screen.queryByText(SLOW_TEXT)).not.toBeInTheDocument();
    await avancarRelogio(4000);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();
    expect(botao().compareDocumentPosition(screen.getByText(SLOW_TEXT))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    await avancarRelogio(55000);
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(radio('Noé')).toBeChecked();
    expect(botao()).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByTestId('quiz-enviando')).not.toBeInTheDocument();
  });

  it('falha no envio mantém a escolha e "Tentar de novo" reenvia a mesma, uma vez', async () => {
    const pedidos = [];
    let soltar;
    server.use(
      http.post(`${API}/questions/answer`, async ({ request }) => {
        pedidos.push(await request.json());
        if (pedidos.length === 1) return HttpResponse.error();
        await new Promise((resolve) => {
          soltar = resolve;
        });
        return HttpResponse.json({ iscorrect: true });
      }),
    );
    const { user } = await abrir();
    await user.click(radio('Noé'));
    await user.click(botao());

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(radio('Noé')).toBeChecked();
    expect(radio('Davi')).toHaveAttribute('aria-disabled', 'true');
    await user.click(botao());
    expect(pedidos).toHaveLength(1);
    // O "Tentar de novo" é o item seguinte ao botão de ação na ordem de Tab.
    await user.tab();
    expect(screen.getByTestId('tentar-de-novo')).toHaveFocus();

    await user.keyboard('{Enter}');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(botao()).toHaveFocus();
    await user.keyboard('{Enter}{Enter}');
    await waitFor(() => expect(soltar).toBeDefined());
    soltar();
    expect(await screen.findByTestId('quiz-caixa')).toHaveTextContent('Certo!');
    expect(pedidos).toEqual([
      { questionid: 'q1', answer: 1 },
      { questionid: 'q1', answer: 1 },
    ]);
  });

  it('"já respondida" depois de tentar de novo: aviso focado, sem login, e segue', async () => {
    let pedidos = 0;
    server.use(
      http.post(`${API}/questions/answer`, () => {
        pedidos += 1;
        if (pedidos === 1) return new HttpResponse(null, { status: 503 });
        return HttpResponse.json({ erro: 'você já respondeu essa pergunta' }, { status: 400 });
      }),
    );
    const { user, sessionStore } = await abrir();
    await user.click(radio('Noé'));
    await user.click(botao());
    await user.click(await screen.findByTestId('tentar-de-novo'));

    const caixa = await screen.findByTestId('quiz-caixa');
    expect(caixa).toHaveTextContent('Essa pergunta já tinha sido respondida.');
    expect(caixa).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(sessionStore.current().status).toBe('signed-in');
    expect(screen.getByTestId('rota-atual')).toHaveTextContent('/quiz');
    expect(botao()).toHaveTextContent('Próxima pergunta');

    await user.click(botao());
    expect(posicao()).toHaveTextContent('Pergunta 2 de 3');
  });

  it('só pelo teclado: foco na caixa, no botão, na pergunta seguinte e em "Fim da rodada"', async () => {
    server.use(http.get(`${API}/questions`, () => HttpResponse.json(QUIZ_QUESTIONS.slice(0, 2))));
    const { user } = await abrir();

    radio('Moisés').focus();
    await user.keyboard('{ArrowDown}');
    expect(radio('Noé')).toBeChecked();
    await user.tab();
    expect(botao()).toHaveFocus();
    await user.keyboard('{Enter}');
    const caixa = await screen.findByTestId('quiz-caixa');
    expect(caixa).toHaveFocus();
    await user.tab();
    expect(botao()).toHaveFocus();

    await user.keyboard(' ');
    expect(posicao()).toHaveFocus();
    expect(posicao()).toHaveTextContent('Pergunta 2 de 2');
    expect(botao()).toBeDisabled();

    await user.click(radio('Davi'));
    await user.click(botao());
    await screen.findByTestId('quiz-caixa');
    expect(botao()).toHaveTextContent('Ver resultado');
    await user.click(botao());
    expect(screen.getByRole('heading', { name: 'Fim da rodada' })).toHaveFocus();
  });

  it('sem perguntas novas: mensagem e "Ir para a Bíblia"', async () => {
    server.use(http.get(`${API}/questions`, () => HttpResponse.json([])));
    const { user } = renderApp({ route: '/quiz', signedIn: true });

    expect(
      await screen.findByText('Você já respondeu todas as perguntas. Que tal ler um capítulo?'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('quiz-acao')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ir para a Bíblia' }));

    expect(screen.getByTestId('rota-atual')).toHaveTextContent('/biblia');
    expect(await screen.findByRole('list', { name: 'Livros' })).toBeInTheDocument();
  });

  it('erro de código numa chamada vira o erro comum e não prende o envio', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const request = vi
      .fn()
      .mockRejectedValueOnce(new Error('rodada'))
      .mockResolvedValueOnce({ ok: true, data: QUIZ_QUESTIONS.slice(0, 1) })
      .mockRejectedValueOnce(new Error('envio'))
      .mockResolvedValueOnce({ ok: true, data: { iscorrect: true } })
      .mockRejectedValueOnce(new Error('pontuação'));
    const user = userEvent.setup();
    render(
      <ServicesProvider services={{ apiClient: { request } }}>
        <MemoryRouter>
          <QuizArea />
        </MemoryRouter>
      </ServicesProvider>,
    );

    await user.click(await screen.findByTestId('tentar-de-novo'));
    await screen.findByTestId('quiz-pergunta');
    await user.click(radio('Noé'));
    await user.click(botao());
    await user.click(await screen.findByTestId('tentar-de-novo'));
    await screen.findByTestId('quiz-caixa');
    await user.click(botao());

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(screen.getByTestId('quiz-acertos')).toHaveTextContent('Você acertou 1 de 1');
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledTimes(5);
  });
});
