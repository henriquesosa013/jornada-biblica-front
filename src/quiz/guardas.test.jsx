// Proteções que os fluxos da tela inteira não exercitam: a resposta de uma chamada substituída e o
// `session-expired` sem o AppShell por perto para trocar de tela.
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '../shared/services.jsx';
import { QUIZ_QUESTIONS } from '../test/server.js';
import QuizArea from './QuizArea.jsx';
import ResultadoDaRodada from './ResultadoDaRodada.jsx';

const FALHA = { ok: false, kind: 'unavailable' };
const SESSAO = { ok: false, kind: 'session-expired' };
const perguntas = { ok: true, data: QUIZ_QUESTIONS };

const depois = (result, ms) => new Promise((resolve) => setTimeout(() => resolve(result), ms));

function area(apiClient, { estrito = false } = {}) {
  const tela = (
    <ServicesProvider services={{ apiClient }}>
      <MemoryRouter>
        <QuizArea />
      </MemoryRouter>
    </ServicesProvider>
  );
  return render(estrito ? <StrictMode>{tela}</StrictMode> : tela);
}

function resultado(apiClient) {
  return (
    <MemoryRouter>
      <ResultadoDaRodada
        apiClient={apiClient}
        acertos={1}
        contadas={1}
        fora={0}
        onJogarDeNovo={() => {}}
        tituloRef={createRef()}
      />
    </MemoryRouter>
  );
}

describe('guardas do quiz', () => {
  it('a falha da chamada substituída não esconde o sucesso da rodada', async () => {
    let chamadas = 0;
    const apiClient = {
      request: () => {
        chamadas += 1;
        return chamadas === 1 ? depois(FALHA, 0) : depois(perguntas, 30);
      },
    };

    area(apiClient, { estrito: true });

    expect(await screen.findByTestId('quiz-pergunta')).toBeInTheDocument();
    expect(chamadas).toBe(2);
  });

  it('a falha atrasada da chamada substituída não apaga a pontuação', async () => {
    let chamadas = 0;
    const apiClient = {
      request: () => {
        chamadas += 1;
        return chamadas === 1 ? depois(FALHA, 30) : depois({ ok: true, data: { score: 9 } }, 0);
      },
    };

    render(<StrictMode>{resultado(apiClient)}</StrictMode>);
    expect(await screen.findByText('Pontuação total: 9')).toBeInTheDocument();
    await depois(null, 60);

    expect(screen.getByText('Pontuação total: 9')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('session-expired ao carregar a rodada não mostra erro', async () => {
    let chamadas = 0;
    area({
      request: async () => {
        chamadas += 1;
        return SESSAO;
      },
    });
    await waitFor(() => expect(chamadas).toBe(1));
    await depois(null, 20);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('tentar-de-novo')).not.toBeInTheDocument();
  });

  it('session-expired no envio não mostra erro nem conta a pergunta', async () => {
    let envios = 0;
    const user = userEvent.setup();
    area({
      request: async ({ path }) => {
        if (path === '/questions') return perguntas;
        envios += 1;
        return SESSAO;
      },
    });
    await screen.findByTestId('quiz-pergunta');

    await user.click(screen.getByTestId('quiz-alternativa-0'));
    await user.click(screen.getByTestId('quiz-acao'));
    await waitFor(() => expect(envios).toBe(1));
    await depois(null, 20);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('quiz-caixa')).not.toBeInTheDocument();
    expect(screen.queryByTestId('tentar-de-novo')).not.toBeInTheDocument();
  });

  it('session-expired na pontuação não vira erro na linha', async () => {
    let chamadas = 0;
    render(
      resultado({
        request: async () => {
          chamadas += 1;
          return SESSAO;
        },
      }),
    );
    await waitFor(() => expect(chamadas).toBe(1));
    await depois(null, 20);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('tentar-de-novo')).not.toBeInTheDocument();
  });
});
