import { act, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TOKEN_KEY } from '../shared/sessionStore.js';
import { API, server } from '../test/server.js';
import { renderApp } from '../test/renderApp.jsx';

const route = () => screen.getByTestId('rota-atual').textContent;

describe('fluxos de ponta a ponta (AppShell + conta + ApiClient + API simulada)', () => {
  it('cadastro, entrada e saída', async () => {
    const users = new Map();
    server.use(
      http.post(`${API}/register`, async ({ request }) => {
        const { name, email, password } = await request.json();
        if (users.has(email))
          return HttpResponse.json({ erro: 'usuario ja existe' }, { status: 400 });
        users.set(email, { name, password });
        return HttpResponse.json({ name, email, password }, { status: 201 });
      }),
      http.post(`${API}/login`, async ({ request }) => {
        const { email, password } = await request.json();
        const found = users.get(email);
        if (!found) return new HttpResponse(null, { status: 404 });
        if (found.password !== password)
          return HttpResponse.json({ erro: 'senha incorreta' }, { status: 400 });
        return HttpResponse.json({ token: 'token-do-ana' });
      }),
    );
    const { user, sessionStore } = renderApp();

    // Página inicial sem sessão -> "Começar agora" -> cadastro.
    await user.click(screen.getByTestId('inicio-principal'));
    expect(route()).toBe('/criar-conta');
    await user.type(screen.getByLabelText('Nome'), 'Ana');
    await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo');
    await user.click(screen.getByTestId('enviar'));

    // Cadastro bem-sucedido -> Entrar com aviso e e-mail sugerido.
    await waitFor(() => expect(route()).toBe('/entrar'));
    expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent(
      'Conta criada. Entre para continuar.',
    );
    await user.type(screen.getByLabelText('Senha'), 'segredo');
    await user.click(screen.getByTestId('enviar'));

    // Entrada -> página inicial logada, com o menu de sessão.
    await waitFor(() => expect(route()).toBe('/'));
    expect(sessionStore.current().status).toBe('signed-in');
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe('token-do-ana');
    expect(screen.getByTestId('menu-quiz')).toBeInTheDocument();

    // O quiz é aberto com sessão e carrega a primeira pergunta.
    await user.click(screen.getByTestId('menu-quiz'));
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();
    expect(await screen.findByText('Quem construiu a arca?')).toBeInTheDocument();

    // Sair -> página inicial sem sessão e sem aviso, token apagado.
    await user.click(screen.getByRole('button', { name: 'Sair' }));
    expect(route()).toBe('/');
    expect(sessionStore.current()).toMatchObject({ status: 'signed-out', reason: 'logout' });
    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(screen.getByTestId('inicio-principal')).toHaveTextContent('Começar agora');
  });

  it('token recusado em tela protegida leva a Entrar com aviso e, depois do login, volta à tela', async () => {
    server.use(
      http.get(`${API}/users/me`, () => new HttpResponse(null, { status: 401 })),
      http.post(`${API}/login`, () => HttpResponse.json({ token: 'token-novo' })),
    );
    const { user, apiClient, sessionStore } = renderApp({ route: '/quiz', signedIn: true });
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();

    // Uma chamada protegida da tela é recusada pela API.
    let result;
    await act(async () => {
      result = await apiClient.request({ path: '/users/me', auth: true });
    });

    expect(result).toEqual({ ok: false, kind: 'session-expired' });
    expect(sessionStore.current()).toMatchObject({
      status: 'signed-out',
      reason: 'rejected-token',
    });
    expect(route()).toBe('/entrar');
    expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent(
      'Seu acesso expirou. Entre de novo para continuar.',
    );
    expect(screen.queryByTestId('tela-quiz')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo');
    await user.click(screen.getByTestId('enviar'));

    await waitFor(() => expect(route()).toBe('/quiz'));
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();
    expect(sessionStore.token()).toBe('token-novo');
    expect(await screen.findByText('Quem construiu a arca?')).toBeInTheDocument();
  });

  it('"já respondeu" nunca pede login: a sessão e a tela continuam como estavam', async () => {
    server.use(
      http.post(`${API}/questions/answer`, () =>
        HttpResponse.json({ erro: 'você já respondeu essa pergunta' }, { status: 400 }),
      ),
    );
    const { apiClient, sessionStore } = renderApp({ route: '/quiz', signedIn: true });

    let result;
    await act(async () => {
      result = await apiClient.request({
        method: 'POST',
        path: '/questions/answer',
        body: { questionid: 'q1', answer: 1 },
        auth: true,
      });
    });

    expect(result).toEqual({ ok: false, kind: 'already-answered' });
    expect(sessionStore.current().status).toBe('signed-in');
    expect(route()).toBe('/quiz');
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();
    expect(await screen.findByText('Quem construiu a arca?')).toBeInTheDocument();
  });
});
