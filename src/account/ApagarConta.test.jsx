import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TOKEN_KEY } from '../shared/sessionStore.js';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

const route = () => screen.getByTestId('rota-atual').textContent;

describe('Apagar minha conta', () => {
  it('pede a senha, apaga, sai e diz que apagou', async () => {
    const corpos = [];
    server.use(
      http.delete(`${API}/users/me`, async ({ request }) => {
        corpos.push(await request.json());
        return HttpResponse.json({ message: 'conta apagada' });
      }),
    );
    const { user, sessionStore } = renderApp({ route: '/perfil', signedIn: true });
    await user.click(await screen.findByTestId('apagar-conta'));
    expect(screen.getByTestId('campo-senha-apagar')).toHaveFocus();

    await user.click(screen.getByTestId('apagar-conta-sim'));
    expect(screen.getByText('Informe uma senha.')).toBeInTheDocument();
    expect(corpos).toEqual([]);

    await user.type(screen.getByTestId('campo-senha-apagar'), 'segredo');
    await user.click(screen.getByTestId('apagar-conta-sim'));
    await waitFor(() => expect(route()).toBe('/entrar'));
    expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent('Sua conta foi apagada.');
    expect(corpos).toEqual([{ password: 'segredo' }]);
    expect(sessionStore.current().status).toBe('signed-out');
    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('senha errada, limite e falha não apagam nem tiram a pessoa da conta', async () => {
    const respostas = [
      HttpResponse.json({ erro: 'senha incorreta' }, { status: 400 }),
      new HttpResponse(null, { status: 429 }),
      new HttpResponse(null, { status: 500 }),
    ];
    server.use(http.delete(`${API}/users/me`, () => respostas.shift()));
    const { user, sessionStore } = renderApp({ route: '/perfil', signedIn: true });
    await user.click(await screen.findByTestId('apagar-conta'));

    await user.type(screen.getByTestId('campo-senha-apagar'), 'x');
    await user.click(screen.getByTestId('apagar-conta-sim'));
    expect(await screen.findByText('A senha não está certa.')).toBeInTheDocument();
    expect(screen.getByTestId('campo-senha-apagar')).toHaveValue('');

    await user.type(screen.getByTestId('campo-senha-apagar'), 'x');
    await user.click(screen.getByTestId('apagar-conta-sim'));
    expect(await screen.findByText(/Muitas tentativas/)).toBeInTheDocument();
    await user.click(screen.getByTestId('apagar-conta-sim'));
    expect(await screen.findByText(/Não foi possível apagar/)).toBeInTheDocument();
    expect(sessionStore.current().status).toBe('signed-in');

    await user.click(screen.getByTestId('apagar-conta-nao'));
    expect(screen.getByTestId('apagar-conta')).toHaveFocus();
  });
});
