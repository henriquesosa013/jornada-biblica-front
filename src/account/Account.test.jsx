import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TOKEN_KEY } from '../shared/sessionStore.js';
import { API, server } from '../test/server.js';
import { renderApp } from '../test/renderApp.jsx';

const route = () => screen.getByTestId('rota-atual').textContent;

async function fillRegister(
  user,
  { name = 'Ana', email = 'ana@exemplo.com', password = 'segredo' },
) {
  if (name) await user.type(screen.getByLabelText('Nome'), name);
  if (email) await user.type(screen.getByLabelText('E-mail'), email);
  if (password) await user.type(screen.getByLabelText('Senha'), password);
}

async function fillLogin(user, { email = 'ana@exemplo.com', password = 'segredo' }) {
  if (email) await user.type(screen.getByLabelText('E-mail'), email);
  if (password) await user.type(screen.getByLabelText('Senha'), password);
}

describe('Criar conta (T2)', () => {
  it('cadastro válido leva a Entrar com o e-mail preenchido e o aviso de conta criada', async () => {
    let sent = null;
    server.use(
      http.post(`${API}/register`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ name: 'Ana', email: 'ana@exemplo.com' }, { status: 201 });
      }),
    );
    const { user } = renderApp({ route: '/criar-conta' });
    expect(screen.getByLabelText('Nome')).toHaveFocus();

    await fillRegister(user, {});
    await user.click(screen.getByTestId('enviar'));

    await waitFor(() => expect(route()).toBe('/entrar'));
    expect(sent).toEqual({ name: 'Ana', email: 'ana@exemplo.com', password: 'segredo' });
    expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent(
      'Conta criada. Entre para continuar.',
    );
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
    expect(screen.getByLabelText('Senha')).toHaveValue('');
  });

  it('a validação impede o envio e aponta o campo, mantendo o que foi digitado', async () => {
    let calls = 0;
    server.use(
      http.post(`${API}/register`, () => {
        calls += 1;
        return new HttpResponse(null, { status: 201 });
      }),
    );
    const { user } = renderApp({ route: '/criar-conta' });

    await fillRegister(user, { email: 'sem-arroba', password: '' });
    await user.click(screen.getByTestId('enviar'));

    expect(calls).toBe(0);
    expect(screen.getByTestId('campo-email-erro')).toHaveTextContent('Informe um e-mail válido.');
    expect(screen.getByTestId('campo-senha-erro')).toHaveTextContent('Informe uma senha.');
    expect(screen.queryByTestId('campo-nome-erro')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Nome')).toHaveValue('Ana');
    expect(screen.getByLabelText('E-mail')).toHaveValue('sem-arroba');
    // O foco vai ao primeiro campo com erro.
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
  });

  it('valida ao sair do campo e o erro some quando o campo é corrigido', async () => {
    const { user } = renderApp({ route: '/criar-conta' });

    await user.click(screen.getByLabelText('E-mail'));
    await user.tab();
    expect(screen.getByTestId('campo-email-erro')).toHaveTextContent('Informe um e-mail válido.');

    await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
    expect(screen.queryByTestId('campo-email-erro')).not.toBeInTheDocument();
  });

  it('e-mail já usado mostra o aviso com link para Entrar e mantém os dados', async () => {
    server.use(
      http.post(`${API}/register`, () =>
        HttpResponse.json({ erro: 'usuario ja existe' }, { status: 400 }),
      ),
    );
    const { user } = renderApp({ route: '/criar-conta' });

    await fillRegister(user, {});
    await user.click(screen.getByTestId('enviar'));

    const aviso = await screen.findByTestId('aviso-email-em-uso');
    expect(aviso).toHaveTextContent('Este e-mail já tem uma conta.');
    expect(screen.getByTestId('link-entrar-aviso')).toHaveAttribute('href', '/entrar');
    expect(screen.getByLabelText('Nome')).toHaveValue('Ana');
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
    expect(screen.getByLabelText('Senha')).toHaveValue('segredo');
    expect(route()).toBe('/criar-conta');
  });

  it('o envio duplo é bloqueado: o botão fica desativado desde o clique e só uma chamada sai', async () => {
    let calls = 0;
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    server.use(
      http.post(`${API}/register`, async () => {
        calls += 1;
        await gate;
        return new HttpResponse(null, { status: 201 });
      }),
    );
    const { user } = renderApp({ route: '/criar-conta' });
    await fillRegister(user, {});

    const form = screen.getByTestId('form-criar-conta');
    fireEvent.submit(form);
    fireEvent.submit(form);

    await waitFor(() => expect(screen.getByTestId('enviar')).toBeDisabled());
    fireEvent.submit(form);
    release();
    await waitFor(() => expect(route()).toBe('/entrar'));
    expect(calls).toBe(1);
  });

  it('API fora do ar mostra o erro com "Tentar de novo", que reenvia os mesmos dados', async () => {
    const bodies = [];
    server.use(
      http.post(`${API}/register`, async ({ request }) => {
        bodies.push(await request.json());
        return bodies.length === 1
          ? new HttpResponse(null, { status: 503 })
          : new HttpResponse(null, { status: 201 });
      }),
    );
    const { user } = renderApp({ route: '/criar-conta' });
    await fillRegister(user, {});
    await user.click(screen.getByTestId('enviar'));

    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(route()).toBe('/entrar'));
    expect(bodies).toHaveLength(2);
    expect(bodies[1]).toEqual(bodies[0]);
  });
});

describe('Entrar (T3)', () => {
  it('entrada correta guarda só o token e leva à página inicial já com sessão', async () => {
    server.use(http.post(`${API}/login`, () => HttpResponse.json({ token: 'tok-123' })));
    const { user, sessionStore } = renderApp({ route: '/entrar' });
    expect(screen.getByLabelText('E-mail')).toHaveFocus();

    await fillLogin(user, {});
    await user.click(screen.getByTestId('enviar'));

    await waitFor(() => expect(route()).toBe('/'));
    expect(sessionStore.current().status).toBe('signed-in');
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe('tok-123');
    expect(Object.keys(window.localStorage)).toEqual([TOKEN_KEY]);
    expect(screen.getByTestId('inicio-principal')).toHaveTextContent('Jogar o quiz');
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it('credenciais erradas mantêm o e-mail, limpam a senha e não dizem qual está errada', async () => {
    server.use(http.post(`${API}/login`, () => new HttpResponse(null, { status: 404 })));
    const { user, sessionStore } = renderApp({ route: '/entrar' });

    await fillLogin(user, {});
    await user.click(screen.getByTestId('enviar'));

    expect(await screen.findByTestId('aviso-credenciais')).toHaveTextContent(
      'E-mail ou senha incorretos.',
    );
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com');
    expect(screen.getByLabelText('Senha')).toHaveValue('');
    expect(screen.getByLabelText('Senha')).toHaveFocus();
    expect(sessionStore.current().status).toBe('signed-out');
    expect(window.localStorage.length).toBe(0);
  });

  it('API indisponível mostra "Tentar de novo" e o reenvio entra com os mesmos dados', async () => {
    let calls = 0;
    server.use(
      http.post(`${API}/login`, () => {
        calls += 1;
        return calls === 1
          ? new HttpResponse(null, { status: 500 })
          : HttpResponse.json({ token: 'tok-2' });
      }),
    );
    const { user, sessionStore } = renderApp({ route: '/entrar' });
    await fillLogin(user, {});
    await user.click(screen.getByTestId('enviar'));

    expect(await screen.findByText('Não foi possível falar com o servidor.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    await waitFor(() => expect(route()).toBe('/'));
    expect(calls).toBe(2);
    expect(sessionStore.token()).toBe('tok-2');
  });

  it('campos vazios não enviam e são apontados em texto', async () => {
    let calls = 0;
    server.use(
      http.post(`${API}/login`, () => {
        calls += 1;
        return HttpResponse.json({ token: 'x' });
      }),
    );
    const { user } = renderApp({ route: '/entrar' });

    await user.click(screen.getByTestId('enviar'));

    expect(calls).toBe(0);
    expect(screen.getByTestId('campo-email-erro')).toHaveTextContent('Informe um e-mail válido.');
    expect(screen.getByTestId('campo-senha-erro')).toHaveTextContent('Informe uma senha.');
  });

  it('quem já tem sessão e abre Entrar ou Criar conta vai para a página inicial', () => {
    const primeira = renderApp({ route: '/entrar', signedIn: true });
    expect(route()).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
    primeira.unmount();

    renderApp({ route: '/criar-conta', signedIn: true });
    expect(route()).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
  });
});
