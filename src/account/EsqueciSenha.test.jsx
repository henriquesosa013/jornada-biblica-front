import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

let pedidos;
let trocas;
beforeEach(() => {
  pedidos = [];
  trocas = [];
  server.use(
    http.post(`${API}/password/forgot`, async ({ request }) => {
      pedidos.push(await request.json());
      return HttpResponse.json({});
    }),
    http.post(`${API}/password/reset`, async ({ request }) => {
      const corpo = await request.json();
      trocas.push(corpo);
      return corpo.codigo === '123456'
        ? HttpResponse.json({})
        : HttpResponse.json({ erro: 'código inválido ou vencido' }, { status: 400 });
    }),
  );
});

describe('Esqueci minha senha', () => {
  it('leva o e-mail de Entrar, pede o código, troca a senha e volta com ele preenchido', async () => {
    const { user } = renderApp({ route: '/entrar' });
    await user.type(await screen.findByLabelText('E-mail'), 'ana@exemplo.com');
    await user.click(screen.getByTestId('link-esqueci-senha'));
    expect(await screen.findByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
    await user.click(screen.getByTestId('pedir-codigo'));
    expect(pedidos).toEqual([{ email: 'ana@exemplo.com' }]);

    const codigo = await screen.findByLabelText('Código de 6 números');
    expect(codigo).toHaveFocus();
    expect(screen.getByText(/Se houver uma conta/)).toBeInTheDocument();

    await user.click(screen.getByTestId('trocar-senha'));
    expect(screen.getByText('O código tem 6 números.')).toBeInTheDocument();
    await user.type(codigo, '000 000');
    await user.click(screen.getByTestId('trocar-senha'));
    expect(screen.getByLabelText('Senha nova')).toHaveFocus();
    expect(trocas).toEqual([]);

    await user.type(screen.getByLabelText('Senha nova'), 'nova-senha');
    await user.click(screen.getByTestId('trocar-senha'));
    expect(await screen.findByText(/Código errado ou vencido/)).toBeInTheDocument();

    await user.clear(codigo);
    await user.type(codigo, '123456');
    await user.click(screen.getByTestId('trocar-senha'));
    expect(await screen.findByText(/Senha trocada/)).toBeInTheDocument();
    expect(trocas.at(-1)).toEqual({
      email: 'ana@exemplo.com',
      codigo: '123456',
      password: 'nova-senha',
    });
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
  });

  it('confere o e-mail e explica quando o envio está desligado', async () => {
    server.use(
      http.post(`${API}/password/forgot`, () => new HttpResponse(null, { status: 503 }), {
        once: true,
      }),
    );
    const { user } = renderApp({ route: '/esqueci-senha' });
    await user.click(await screen.findByTestId('pedir-codigo'));
    expect(screen.getByLabelText('E-mail')).toBeInvalid();
    await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
    await user.click(screen.getByTestId('pedir-codigo'));
    expect(await screen.findByText(/envio de e-mail não está funcionando/)).toBeInTheDocument();

    await user.click(screen.getByTestId('pedir-codigo'));
    await user.click(await screen.findByTestId('outro-codigo'));
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
  });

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
