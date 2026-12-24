import { act, fireEvent, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createRef } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ERROR_TEXT, SLOW_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import { renderApp } from '../test/renderApp.jsx';
import { API, QUIZ_QUESTIONS, server } from '../test/server.js';
import ResultadoDaRodada from './ResultadoDaRodada.jsx';

afterEach(() => {
  vi.useRealTimers();
});

const botao = () => screen.getByTestId('quiz-acao');
const fim = () => screen.getByRole('heading', { name: 'Fim da rodada' });
const acertos = () => screen.getByTestId('quiz-acertos');
const avancarRelogio = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));

// Responde a rodada inteira (sempre a primeira alternativa) até o botão "Ver resultado".
async function responderTudo(total = 3) {
  const utils = renderApp({ route: '/quiz', signedIn: true });
  await screen.findByTestId('quiz-pergunta');
  for (let indice = 0; indice < total; indice += 1) {
    await utils.user.click(screen.getByTestId('quiz-alternativa-0'));
    await utils.user.click(botao());
    await screen.findByTestId('quiz-caixa');
    if (indice < total - 1) await utils.user.click(botao());
  }
  return utils;
}

// Só a parte do resultado, com contagens escolhidas pelo teste.
function renderizar({ acertos: certas, contadas, fora }) {
  const apiClient = { request: async () => ({ ok: true, data: { score: 7 } }) };
  return render(
    <MemoryRouter>
      <ResultadoDaRodada
        apiClient={apiClient}
        acertos={certas}
        contadas={contadas}
        fora={fora}
        onJogarDeNovo={() => {}}
        tituloRef={createRef()}
      />
    </MemoryRouter>,
  );
}

describe('ResultadoDaRodada', () => {
  it('mostra "Você acertou X de N" e a pontuação total, com o foco no título', async () => {
    let envios = 0;
    server.use(
      http.post(`${API}/questions/answer`, () => {
        envios += 1;
        return HttpResponse.json({ iscorrect: envios !== 2 });
      }),
    );
    const { user } = await responderTudo();

    await user.click(botao());

    expect(fim()).toHaveFocus();
    expect(acertos()).toHaveTextContent('Você acertou 2 de 3');
    expect(screen.queryByTestId('quiz-fora-da-conta')).not.toBeInTheDocument();
    expect(await screen.findByTestId('quiz-pontuacao')).toHaveTextContent('Pontuação total: 12');
  });

  it.each([
    [3, 3, 3, 'Rodada perfeita!'],
    [2, 3, 2, 'Muito bem! Continue assim.'],
    [0, 2, 0, 'Cada rodada ensina um pouco mais. Tente outra!'],
  ])('%i de %i: acende %i lâmpadas e diz "%s"', async (certas, contadas, acesas, recado) => {
    renderizar({ acertos: certas, contadas, fora: 3 - contadas });
    const lampadas = screen.getByTestId('quiz-lampadas');
    expect(lampadas.children).toHaveLength(contadas);
    expect(lampadas.querySelectorAll('.quiz-lampada-acesa')).toHaveLength(acesas);
    expect(screen.getByTestId('quiz-recado')).toHaveTextContent(recado);
    await screen.findByTestId('quiz-pontuacao');
  });

  it('nota das perguntas fora da conta no singular, no plural e com nenhuma contada', async () => {
    const um = renderizar({ acertos: 1, contadas: 2, fora: 1 });
    expect(screen.getByTestId('quiz-fora-da-conta')).toHaveTextContent(
      '1 pergunta não entrou na contagem.',
    );
    expect(await screen.findByText('Pontuação total: 7')).toBeInTheDocument();
    um.unmount();

    renderizar({ acertos: 0, contadas: 0, fora: 3 });
    expect(acertos()).toHaveTextContent('Nenhuma pergunta entrou na contagem desta rodada.');
    expect(screen.queryByText(/Você acertou/)).not.toBeInTheDocument();
    expect(screen.getByTestId('quiz-fora-da-conta')).toHaveTextContent(
      '3 perguntas não entraram na contagem.',
    );
    expect(await screen.findByText('Pontuação total: 7')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jogar de novo' })).toBeInTheDocument();
  });

  it('pontuação pendente: "Carregando…", demora e erro aos 60 s só na linha dela', async () => {
    server.use(http.get(`${API}/users/me`, () => new Promise(() => {})));
    await responderTudo();
    vi.useFakeTimers();
    fireEvent.click(botao());

    expect(screen.queryByTestId('estado-carregando')).not.toBeInTheDocument();
    await avancarRelogio(1200);
    expect(screen.getByTestId('estado-carregando')).toBeInTheDocument();
    await avancarRelogio(4000);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();
    await avancarRelogio(55000);
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(acertos()).toHaveTextContent('Você acertou 3 de 3');
  });

  it('falha na pontuação mantém o acerto, e "Tentar de novo" foca o título e repete só ela', async () => {
    let perfis = 0;
    server.use(
      http.get(`${API}/users/me`, () => {
        perfis += 1;
        return perfis === 1
          ? new HttpResponse(null, { status: 500 })
          : HttpResponse.json({ score: 30 });
      }),
    );
    const { user } = await responderTudo();
    await user.click(botao());
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(acertos()).toHaveTextContent('Você acertou 3 de 3');

    await user.click(screen.getByTestId('tentar-de-novo'));

    expect(fim()).toHaveFocus();
    expect(await screen.findByTestId('quiz-pontuacao')).toHaveTextContent('Pontuação total: 30');
    expect(perfis).toBe(2);
  });

  it('pontuação fora do formato também vira erro só na linha', async () => {
    server.use(http.get(`${API}/users/me`, () => HttpResponse.json({ score: 'muitos' })));
    const { user } = await responderTudo();
    await user.click(botao());

    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(screen.queryByTestId('quiz-pontuacao')).not.toBeInTheDocument();
    expect(screen.queryByText('muitos')).not.toBeInTheDocument();
  });

  it('"Jogar de novo" busca outra rodada do começo, com o foco na pergunta 1', async () => {
    let rodadas = 0;
    server.use(
      http.get(`${API}/questions`, () => {
        rodadas += 1;
        return HttpResponse.json(rodadas === 1 ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.slice(2));
      }),
    );
    const { user } = await responderTudo();
    await user.click(botao());

    await user.click(screen.getByRole('button', { name: 'Jogar de novo' }));

    expect(screen.queryByTestId('quiz-resultado')).not.toBeInTheDocument();
    await screen.findByTestId('quiz-pergunta');
    expect(screen.getByTestId('quiz-posicao')).toHaveTextContent('Pergunta 1 de 1');
    expect(screen.getByTestId('quiz-posicao')).toHaveFocus();
    expect(botao()).toBeDisabled();
    expect(rodadas).toBe(2);
  });

  it('"Voltar ao início" leva à página inicial', async () => {
    const { user } = await responderTudo();
    await user.click(botao());

    await user.click(screen.getByTestId('quiz-inicio'));

    expect(screen.getByTestId('rota-atual').textContent).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
  });
});
