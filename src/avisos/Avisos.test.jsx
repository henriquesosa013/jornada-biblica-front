import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

const aviso = (id, resto) => ({
  _id: String(id),
  tipo: 'geral',
  title: `Aviso ${id}`,
  description: 'Texto',
  createdAt: `2026-03-0${id}T12:00:00Z`,
  novo: false,
  ...resto,
});

let avisos;
let vistos;
beforeEach(() => {
  avisos = [aviso(3, { tipo: 'amizade', novo: true }), aviso(2)];
  vistos = [];
  server.use(
    http.get(`${API}/notifications`, () => HttpResponse.json(avisos)),
    http.get(`${API}/notifications/unread`, () =>
      HttpResponse.json({ total: vistos.length ? 0 : 1 }),
    ),
    http.put(`${API}/notifications/seen`, async ({ request }) => {
      vistos.push((await request.json()).ate);
      return HttpResponse.json({});
    }),
  );
});

describe('Avisos', () => {
  it('o menu mostra quantos são novos, e abrir a tela marca como vistos', async () => {
    const { user } = renderApp({ route: '/biblia', signedIn: true });
    expect(await screen.findByTestId('avisos-novos')).toHaveTextContent('1');
    await user.click(screen.getByRole('link', { name: 'Avisos (1 novo)' }));

    const [primeiro, segundo] = await screen.findAllByTestId('aviso');
    expect(primeiro).toHaveTextContent('NovoAviso 3');
    expect(segundo).not.toHaveTextContent('Novo');
    expect(screen.queryByTestId('avisos-novos')).not.toBeInTheDocument();
    await waitFor(() => expect(vistos).toEqual(['2026-03-03T12:00:00Z']));

    await user.click(screen.getByTestId('menu-perfil'));
    expect(screen.queryByTestId('avisos-novos')).not.toBeInTheDocument();
  });

  it('sem avisos, diz que está vazio', async () => {
    avisos = [];
    renderApp({ route: '/avisos', signedIn: true });
    expect(await screen.findByTestId('avisos-vazio')).toBeInTheDocument();
    expect(vistos).toEqual([]);
  });
});
