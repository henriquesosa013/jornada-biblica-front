import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

const duvida = (id, resto) => ({
  _id: id,
  title: `Assunto ${id}`,
  description: 'Texto',
  answer: null,
  autor: 'Beto',
  createdAt: '2026-03-03T12:00:00Z',
  ...resto,
});
const abrir = () => renderApp({ route: '/duvidas', signedIn: true });

let minhas;
beforeEach(() => {
  minhas = [duvida('d1', { answer: 'Assim.' })];
  server.use(http.get(`${API}/fac`, () => HttpResponse.json(minhas)));
});

describe('Dúvidas', () => {
  it('envia uma dúvida e mostra as respostas', async () => {
    server.use(
      http.post(`${API}/fac`, async ({ request }) => {
        minhas = [duvida('d2', await request.json()), ...minhas];
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const { user } = abrir();
    expect(await screen.findByText('Assim.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Assunto'), 'Login');
    await user.click(screen.getByTestId('form-duvida-enviar'));
    expect(screen.getByText('Escreva sua dúvida.')).toBeInTheDocument();
    expect(screen.getByLabelText('Sua dúvida')).toHaveFocus();

    await user.type(screen.getByLabelText('Sua dúvida'), 'Como entro?');
    await user.click(screen.getByTestId('form-duvida-enviar'));
    expect(await screen.findByText('Dúvida enviada.')).toBeInTheDocument();
    const [nova] = screen.getAllByTestId('duvida');
    expect(nova).toHaveTextContent('Login');
    expect(nova).toHaveTextContent('Esperando resposta.');
    expect(screen.getByLabelText('Assunto')).toHaveValue('');
  });

  it('mantém o que foi escrito se o envio falhar', async () => {
    server.use(http.post(`${API}/fac`, () => new HttpResponse(null, { status: 500 })));
    const { user } = abrir();
    await user.type(await screen.findByLabelText('Assunto'), 'A');
    await user.type(screen.getByLabelText('Sua dúvida'), 'B');
    await user.click(screen.getByTestId('form-duvida-enviar'));
    expect(await screen.findByText(/Não foi possível enviar/)).toBeInTheDocument();
    expect(screen.getByLabelText('Sua dúvida')).toHaveValue('B');
  });
});
