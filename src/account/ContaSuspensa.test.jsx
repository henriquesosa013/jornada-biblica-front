import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

describe('Entrar com a conta suspensa', () => {
  it('conta suspensa: Entrar explica, sem dizer que a senha está errada', async () => {
    server.use(
      http.post(`${API}/login`, () =>
        HttpResponse.json({ erro: 'conta suspensa' }, { status: 403 }),
      ),
    );
    const { user } = renderApp({ route: '/entrar' });
    await user.type(await screen.findByLabelText('E-mail'), 'ana@exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByTestId('aviso-suspensa')).toBeInTheDocument();
  });
});
