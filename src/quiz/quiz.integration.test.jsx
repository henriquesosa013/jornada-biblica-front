// Fluxos do quiz de ponta a ponta: AppShell + QuizArea + ApiClient + API simulada.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY } from '../shared/sessionStore.js';
import { renderApp } from '../test/renderApp.jsx';
import { API, QUIZ_QUESTIONS, server, USER_PROFILE } from '../test/server.js';

const route = () => screen.getByTestId('rota-atual').textContent;
const botao = () => screen.getByTestId('quiz-acao');
const posicao = () => screen.getByTestId('quiz-posicao');

async function responder(user) {
  await user.click(screen.getByTestId('quiz-alternativa-1'));
  await user.click(botao());
  await screen.findByTestId('quiz-caixa');
}

async function entrar(user) {
  await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
  await user.type(screen.getByLabelText('Senha'), 'segredo');
  await user.click(screen.getByTestId('enviar'));
  await waitFor(() => expect(route()).toBe('/quiz'));
}

function adiada() {
  let soltar;
  const promessa = new Promise((resolve) => {
    soltar = resolve;
  });
  return { promessa, soltar: () => soltar() };
}

const REFUSALS = {
  401: () => new HttpResponse(null, { status: 401 }),
  'erro no token': () => HttpResponse.json({ mensagem: 'erro no token' }, { status: 400 }),
};

const CALLS = {
  'carregar a rodada': { method: 'get', path: '/questions', ok: QUIZ_QUESTIONS },
  'enviar a resposta': { method: 'post', path: '/questions/answer', ok: { iscorrect: true } },
  'ler a pontuação': { method: 'get', path: '/users/me', ok: USER_PROFILE },
};

describe('quiz de ponta a ponta', () => {
  it('rodada completa: nada além do token fica no navegador e nada vai para o console', async () => {
    const consoles = ['log', 'info', 'warn', 'error', 'debug'].map((nome) =>
      vi.spyOn(console, nome),
    );
    const { user } = renderApp({ route: '/', signedIn: true });
    await user.click(screen.getByTestId('inicio-principal'));
    await screen.findByTestId('quiz-pergunta');

    for (let indice = 0; indice < 3; indice += 1) {
      expect(posicao()).toHaveTextContent(`Pergunta ${indice + 1} de 3`);
      await responder(user);
      await user.click(botao());
    }

    expect(screen.getByTestId('quiz-acertos')).toHaveTextContent('Você acertou 3 de 3');
    expect(await screen.findByTestId('quiz-pontuacao')).toHaveTextContent('Pontuação total: 12');
    expect(screen.queryByText(USER_PROFILE.email)).not.toBeInTheDocument();
    expect(Object.keys(window.localStorage)).toEqual([TOKEN_KEY]);
    expect(window.sessionStorage).toHaveLength(0);
    for (const spy of consoles) expect(spy).not.toHaveBeenCalled();
  });

  it('sem sessão pede o login e depois chega ao quiz (AC3.1.1)', async () => {
    server.use(http.post(`${API}/login`, () => HttpResponse.json({ token: 'token-novo' })));
    const { user } = renderApp({ route: '/quiz' });
    expect(route()).toBe('/entrar');

    await entrar(user);

    expect(await screen.findByText('Quem construiu a arca?')).toBeInTheDocument();
  });

  const refused = Object.keys(CALLS).flatMap((call) =>
    Object.keys(REFUSALS).map((refusal) => [call, refusal]),
  );

  it.each(refused)(
    'token recusado ao %s (%s): vai para Entrar sem erro do quiz e volta com rodada nova',
    async (call, refusal) => {
      const { method, path, ok } = CALLS[call];
      let recusar = true;
      let rodadas = 0;
      server.use(
        http.get(`${API}/questions`, () => {
          rodadas += 1;
        }),
        http.post(`${API}/login`, () => HttpResponse.json({ token: 'token-novo' })),
      );
      server.use(
        http[method](`${API}${path}`, () => {
          if (path === '/questions') rodadas += 1;
          if (!recusar) return HttpResponse.json(ok);
          recusar = false;
          return REFUSALS[refusal]();
        }),
      );
      const { user } = renderApp({ route: '/quiz', signedIn: true });

      if (path !== '/questions') {
        await screen.findByTestId('quiz-pergunta');
        const perguntas = path === '/users/me' ? 3 : 1;
        for (let indice = 0; indice < perguntas; indice += 1) {
          await user.click(screen.getByTestId('quiz-alternativa-1'));
          await user.click(botao());
          if (path === '/users/me') {
            await screen.findByTestId('quiz-caixa');
            await user.click(botao());
          }
        }
      }

      await waitFor(() => expect(route()).toBe('/entrar'));
      expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent('Seu acesso expirou.');
      expect(screen.queryByTestId('tela-quiz')).not.toBeInTheDocument();
      expect(screen.queryByTestId('estado-erro')).not.toBeInTheDocument();

      const antes = rodadas;
      await entrar(user);
      await screen.findByTestId('quiz-pergunta');
      expect(posicao()).toHaveTextContent('Pergunta 1 de 3');
      expect(botao()).toBeDisabled();
      expect(rodadas).toBe(antes + 1);
    },
  );

  it('sair no meio e voltar começa outra rodada (AC3.2.3)', async () => {
    let rodadas = 0;
    server.use(
      http.get(`${API}/questions`, () => {
        rodadas += 1;
        return HttpResponse.json(QUIZ_QUESTIONS.slice(rodadas - 1));
      }),
    );
    const { user } = renderApp({ route: '/quiz', signedIn: true });
    await screen.findByTestId('quiz-pergunta');
    await responder(user);
    await user.click(botao());
    expect(posicao()).toHaveTextContent('Pergunta 2 de 3');

    await user.click(screen.getByTestId('menu-biblia'));
    await screen.findByRole('list', { name: 'Livros' });
    await user.click(screen.getByTestId('menu-quiz'));

    await screen.findByTestId('quiz-pergunta');
    expect(posicao()).toHaveTextContent('Pergunta 1 de 2');
    expect(screen.getByText('Quem enfrentou Golias?')).toBeInTheDocument();
    expect(rodadas).toBe(2);
  });

  it('respostas atrasadas de uma rodada abandonada não aparecem na nova', async () => {
    const primeiraRodada = adiada();
    const envio = adiada();
    let rodadas = 0;
    let entregues = 0;
    server.use(
      http.get(`${API}/questions`, async () => {
        rodadas += 1;
        if (rodadas > 1) return HttpResponse.json(QUIZ_QUESTIONS.slice(1));
        await primeiraRodada.promessa;
        entregues += 1;
        return HttpResponse.json(QUIZ_QUESTIONS.slice(0, 1));
      }),
      http.post(`${API}/questions/answer`, async () => {
        await envio.promessa;
        entregues += 1;
        return HttpResponse.json({ iscorrect: true });
      }),
    );
    const { user } = renderApp({ route: '/quiz', signedIn: true });
    await waitFor(() => expect(rodadas).toBe(1));

    // Sai com a rodada ainda carregando e volta; depois sai com o envio pendente e volta.
    await user.click(screen.getByTestId('menu-biblia'));
    await user.click(screen.getByTestId('menu-quiz'));
    await screen.findByText('Quem enfrentou Golias?');
    await user.click(screen.getByTestId('quiz-alternativa-0'));
    await user.click(botao());
    await user.click(screen.getByTestId('menu-biblia'));
    await user.click(screen.getByTestId('menu-quiz'));
    await screen.findByText('Quem enfrentou Golias?');
    primeiraRodada.soltar();
    envio.soltar();
    await waitFor(() => expect(entregues).toBe(2));

    expect(screen.queryByTestId('quiz-caixa')).not.toBeInTheDocument();
    expect(posicao()).toHaveTextContent('Pergunta 1 de 2');
    expect(botao()).toBeDisabled();
    expect(screen.queryByText('Quem construiu a arca?')).not.toBeInTheDocument();
  });

  it('o código do quiz não toca na sessão, no armazenamento nem em endereços (NFR5.2, NFR6.1)', () => {
    const pasta = join(process.cwd(), 'src', 'quiz');
    const fontes = readdirSync(pasta).filter((nome) => !nome.includes('.test.'));

    expect(fontes).toContain('QuizArea.jsx');
    for (const nome of fontes) {
      const conteudo = readFileSync(join(pasta, nome), 'utf8');
      expect(conteudo, nome).not.toMatch(/sessionStore|localStorage|sessionStorage/);
      expect(conteudo, nome).not.toMatch(/https?:\/\/|localhost/);
    }
  });
});
