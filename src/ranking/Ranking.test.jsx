import { act, render, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ServicesProvider } from '../shared/services.jsx';
import { ERROR_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import { renderApp } from '../test/renderApp.jsx';
import { API, RANKING, server, USER_PROFILE } from '../test/server.js';
import Ranking from './Ranking.jsx';

const depois = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const abrir = () => renderApp({ route: '/ranking', signedIn: true });
const responder = (corpo, init) =>
  server.use(http.get(`${API}/ranking`, () => HttpResponse.json(corpo, init)));

async function linhas() {
  const tabela = await screen.findByRole('table', { name: 'Ranking' });
  return within(tabela)
    .getAllByRole('row')
    .slice(1)
    .map((linha) => Array.from(linha.children, (celula) => celula.textContent));
}

describe('Ranking', () => {
  it('mostra posição, nome e pontos, com a linha da pessoa destacada', async () => {
    abrir();

    expect(await screen.findByTestId('ranking-voce')).toHaveTextContent('Ana (você)');
    expect(await linhas()).toEqual([
      ['1º', 'Beto', '20'],
      ['2º', 'Ana (você)', '12'],
      ['2º', 'Carla', '12'],
      ['4º', 'Davi', '0'],
    ]);
  });

  it('o pódio mostra os três primeiros, com o primeiro no meio; empate divide o lugar', async () => {
    abrir();
    await screen.findByTestId('ranking-voce');
    const lugares = Array.from(screen.getByTestId('podio').children, (l) => l.textContent);
    expect(lugares).toEqual(['Você12 pontos2º', 'Beto20 pontos1º', 'Carla12 pontos2º']);
  });

  it('com menos de três pessoas pontuando, não há pódio', async () => {
    responder([RANKING[0], RANKING[1], RANKING[3]]);
    abrir();
    expect(await linhas()).toHaveLength(3);
    expect(screen.queryByTestId('podio')).not.toBeInTheDocument();
  });

  it('com mais de 50 pessoas, mostra as 50 primeiras e a linha da pessoa no fim', async () => {
    const outras = Array.from({ length: 60 }, (_, i) => ({
      _id: `p${i}`,
      name: `Pessoa ${i}`,
      score: 100 - i,
    }));
    responder([...outras, { _id: USER_PROFILE._id, name: 'Ana', score: 3 }]);
    abrir();

    expect(await screen.findByTestId('ranking-voce')).toHaveTextContent('61ºAna (você)3');
    expect(await linhas()).toHaveLength(51);
    expect(screen.getByText('As 50 primeiras pessoas.')).toBeInTheDocument();
  });

  it('se não der para saber quem é a pessoa, a lista aparece sem destaque', async () => {
    let perfis = 0;
    server.use(
      http.get(`${API}/users/me`, () => {
        perfis += 1;
        return HttpResponse.json({ name: 'Ana' });
      }),
    );
    abrir();

    expect(await linhas()).toHaveLength(4);
    await waitFor(() => expect(perfis).toBe(1));
    await act(() => depois(20));
    expect(screen.queryByTestId('ranking-voce')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('lista vazia avisa que ninguém pontuou', async () => {
    responder([]);
    abrir();
    expect(await screen.findByText('Ninguém pontuou ainda.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it.each([
    ['corpo que não é lista', { erro: 'x' }, undefined],
    ['só registros estragados', [null, { _id: 'a', name: 'Ana', score: 'muitos' }], undefined],
    ['falha do servidor', {}, { status: 500 }],
  ])('%s: mostra o erro', async (_nome, corpo, init) => {
    responder(corpo, init);
    abrir();
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
  });

  it('um registro estragado não derruba os outros, e sem pontuação vale 0', async () => {
    responder([
      { _id: 'a', name: 'Beto', score: 4 },
      { name: 'sem id' },
      { _id: 'c', name: 'Caio' },
    ]);
    abrir();
    expect(await linhas()).toEqual([
      ['1º', 'Beto', '4'],
      ['2º', 'Caio', '0'],
    ]);
  });

  it('"Tentar de novo" repete a chamada e leva o foco ao título', async () => {
    let chamadas = 0;
    server.use(
      http.get(`${API}/ranking`, () => {
        chamadas += 1;
        return chamadas === 1 ? HttpResponse.error() : HttpResponse.json(RANKING);
      }),
    );
    const { user } = abrir();
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(screen.getByRole('heading', { name: 'Ranking', level: 1 })).toHaveFocus();
    expect(await linhas()).toHaveLength(4);
    expect(chamadas).toBe(2);
  });

  it('marcação no nome aparece literal e campos extras não aparecem', async () => {
    responder([{ _id: 'a', name: '<b>x</b>', score: 1, password: 'segredo-guardado' }]);
    abrir();
    expect(await screen.findByText('<b>x</b>')).toBeInTheDocument();
    expect(screen.queryByText(/segredo-guardado/)).not.toBeInTheDocument();
  });

  it('token recusado: vai a Entrar, sem erro do ranking', async () => {
    responder({ mensagem: 'erro no token' }, { status: 400 });
    abrir();
    await waitFor(() => expect(screen.getByTestId('rota-atual')).toHaveTextContent('/entrar'));
    expect(screen.queryByTestId('estado-erro')).not.toBeInTheDocument();
  });

  it('sem sessão, pede o login', () => {
    renderApp({ route: '/ranking' });
    expect(screen.getByTestId('rota-atual')).toHaveTextContent('/entrar');
  });

  it('a resposta de uma chamada substituída é ignorada', async () => {
    // No modo estrito o efeito roda duas vezes; a primeira chamada termina depois da segunda.
    let chamadas = 0;
    const apiClient = {
      request: async ({ path }) => {
        if (path !== '/ranking') throw new Error('sem perfil');
        chamadas += 1;
        if (chamadas > 1) return { ok: true, data: RANKING };
        await depois(30);
        return { ok: false, kind: 'unavailable' };
      },
    };
    render(
      <StrictMode>
        <ServicesProvider services={{ apiClient }}>
          <MemoryRouter>
            <Ranking />
          </MemoryRouter>
        </ServicesProvider>
      </StrictMode>,
    );
    expect(await linhas()).toHaveLength(4);
    await act(() => depois(50));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(chamadas).toBe(2);
  });
});
