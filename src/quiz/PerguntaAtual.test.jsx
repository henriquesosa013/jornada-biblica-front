// Pergunta e caixa de resultado, pela área montada com o ApiClient de verdade e a API simulada.
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { ServicesProvider } from '../shared/services.jsx';
import { createSessionStore } from '../shared/sessionStore.js';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';
import QuizArea from './QuizArea.jsx';

const abrir = async () => {
  const utils = renderApp({ route: '/quiz', signedIn: true });
  await screen.findByTestId('quiz-pergunta');
  return utils;
};

const botao = () => screen.getByTestId('quiz-acao');
const radio = (nome) => screen.getByRole('radio', { name: new RegExp(nome) });

// Envio que só responde quando o teste manda; conta quantos POST chegaram.
function envioPendente(corpo = { iscorrect: true, correctAnswer: 1 }) {
  const pedidos = [];
  let soltar;
  const liberado = new Promise((resolve) => {
    soltar = resolve;
  });
  server.use(
    http.post(`${API}/questions/answer`, async ({ request }) => {
      pedidos.push(await request.json());
      await liberado;
      return HttpResponse.json(corpo);
    }),
  );
  return { pedidos, soltar };
}

async function responder(user, nome) {
  await user.click(radio(nome));
  await user.click(botao());
  return screen.findByTestId('quiz-caixa');
}

describe('PerguntaAtual: pergunta e caixa de resultado', () => {
  it('mostra posição, progresso, grupo com o nome da pergunta e "Responder" desativado', async () => {
    const { user } = await abrir();

    expect(screen.getByRole('heading', { name: 'Pergunta 1 de 3' })).toBeInTheDocument();
    const progresso = screen.getByRole('progressbar', { name: 'Progresso da rodada' });
    expect(progresso).toHaveAttribute('value', '1');
    expect(progresso).toHaveAttribute('max', '3');
    expect(screen.getByRole('group', { name: 'Quem construiu a arca?' })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getAllByRole('radio')).toHaveLength(4);
    for (const opcao of within(screen.getByRole('main')).getAllByRole('radio'))
      expect(opcao).not.toBeChecked();
    expect(botao()).toHaveTextContent('Responder');
    expect(botao()).toBeDisabled();

    await user.click(radio('Davi'));

    expect(radio('Davi')).toBeChecked();
    expect(botao()).toBeEnabled();
  });

  it('dois cliques e Enter repetido enviam uma só resposta, com o indicador desde o clique', async () => {
    const { pedidos, soltar } = envioPendente();
    const { user } = await abrir();
    await user.click(radio('Noé'));

    await user.dblClick(botao());
    await user.keyboard('{Enter}{Enter}');

    expect(screen.getByTestId('quiz-enviando')).toBeInTheDocument();
    expect(botao()).toHaveAttribute('aria-disabled', 'true');
    expect(botao()).not.toBeDisabled();
    expect(botao()).toHaveFocus();
    soltar();
    await screen.findByTestId('quiz-caixa');
    expect(pedidos).toEqual([{ questionid: 'q1', answer: 1 }]);
  });

  it('dois cliques antes de a tela redesenhar enviam uma só resposta (trava na ação)', async () => {
    const { pedidos, soltar } = envioPendente();
    const { user } = await abrir();
    await user.click(radio('Noé'));

    // Dentro de um só `act` a tela ainda não redesenhou no segundo clique: só a trava protege.
    act(() => {
      botao().click();
      botao().click();
    });
    soltar();
    await screen.findByTestId('quiz-caixa');

    expect(pedidos).toHaveLength(1);
  });

  it('em modo estrito a rodada é pedida duas vezes e a resposta enviada uma só', async () => {
    let gets = 0;
    server.use(
      http.get(`${API}/questions`, () => {
        gets += 1;
      }),
    );
    const { pedidos, soltar } = envioPendente();
    const sessionStore = createSessionStore();
    sessionStore.start('token-da-pessoa');
    const apiClient = createApiClient({ baseUrl: API, sessionStore });
    const user = userEvent.setup();
    render(
      <StrictMode>
        <ServicesProvider services={{ apiClient, sessionStore }}>
          <MemoryRouter>
            <QuizArea />
          </MemoryRouter>
        </ServicesProvider>
      </StrictMode>,
    );
    await screen.findByTestId('quiz-pergunta');

    await user.click(radio('Noé'));
    await user.dblClick(botao());
    soltar();
    await screen.findByTestId('quiz-caixa');

    await waitFor(() => expect(gets).toBe(2));
    expect(pedidos).toHaveLength(1);
  });

  it('acerto: "Certo!" na região de status e a escolha marcada como certa', async () => {
    const { user } = await abrir();

    const caixa = await responder(user, 'Noé');

    expect(screen.getByRole('status')).toBe(caixa);
    expect(caixa).toHaveTextContent('Certo!');
    expect(caixa).toHaveTextContent('✓');
    expect(radio('Noé')).toHaveAccessibleName(/Certa.*Sua resposta/);
    expect(radio('Noé').closest('label')).toHaveClass('quiz-certa');
    expect(botao()).toHaveTextContent('Próxima pergunta');
  });

  it('erro: mostra o texto da certa e marca a certa e a sua resposta', async () => {
    server.use(
      http.post(`${API}/questions/answer`, () =>
        HttpResponse.json({ iscorrect: false, correctAnswer: 1 }),
      ),
    );
    const { user } = await abrir();

    const caixa = await responder(user, 'Davi');

    expect(caixa).toHaveTextContent('Errado. A resposta certa é: Noé.');
    expect(caixa).toHaveTextContent('✕');
    expect(radio('Noé')).toHaveAccessibleName(/Certa/);
    expect(radio('Noé').closest('label')).toHaveClass('quiz-certa');
    expect(radio('Davi')).toHaveAccessibleName(/Sua resposta/);
    expect(radio('Davi').closest('label')).toHaveClass('quiz-errada');
  });

  it('erro sem correctAnswer: só "Errado." e nenhuma alternativa marcada como certa', async () => {
    server.use(http.post(`${API}/questions/answer`, () => HttpResponse.json({ iscorrect: false })));
    const { user } = await abrir();

    const caixa = await responder(user, 'Davi');

    expect(caixa).toHaveTextContent(/Errado\.$/);
    expect(screen.queryByText('Certa')).not.toBeInTheDocument();
    expect(document.querySelector('.quiz-certa')).toBeNull();
    expect(radio('Davi')).toHaveAccessibleName(/Sua resposta/);
  });

  it('alternativas travadas usam aria-disabled, sem disabled, e não mudam', async () => {
    const { pedidos, soltar } = envioPendente();
    const { user } = await abrir();
    await user.click(radio('Noé'));
    await user.click(botao());

    for (const opcao of within(screen.getByRole('main')).getAllByRole('radio')) {
      expect(opcao).toHaveAttribute('aria-disabled', 'true');
      expect(opcao).not.toBeDisabled();
    }
    await user.click(radio('Davi'));
    expect(radio('Davi')).not.toBeChecked();
    expect(radio('Noé')).toBeChecked();

    soltar();
    await screen.findByTestId('quiz-caixa');
    await user.click(radio('Moisés'));
    expect(radio('Noé')).toBeChecked();
    expect(pedidos).toHaveLength(1);
  });

  it('marcação no texto vindo da API aparece literal, também na certa', async () => {
    server.use(
      http.get(`${API}/questions`, () =>
        HttpResponse.json([
          { _id: 'x', question: '<b>x</b> pergunta', answers: ['<i>y</i>', 'outra'] },
        ]),
      ),
      http.post(`${API}/questions/answer`, () =>
        HttpResponse.json({ iscorrect: false, correctAnswer: 0 }),
      ),
    );
    const { user } = await abrir();

    expect(screen.getByRole('group', { name: '<b>x</b> pergunta' })).toBeInTheDocument();
    const caixa = await responder(user, 'outra');

    expect(caixa).toHaveTextContent('A resposta certa é: <i>y</i>.');
    expect(screen.getByTestId('quiz-pergunta').querySelector('b, i')).toBeNull();
  });
});
