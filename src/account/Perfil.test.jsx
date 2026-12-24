import { act, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY } from '../shared/sessionStore.js';
import { ServicesProvider } from '../shared/services.jsx';
import { ERROR_TEXT, SLOW_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import { renderApp } from '../test/renderApp.jsx';
import { API, server, USER_PROFILE } from '../test/server.js';
import Perfil from './Perfil.jsx';

afterEach(() => {
  vi.useRealTimers();
});

const titulo = () => screen.getByRole('heading', { name: 'Perfil', level: 1 });
const avancarRelogio = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const depois = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const abrirPerfil = () => renderApp({ route: '/perfil', signedIn: true });

// Valores da lista de descrição, na ordem em que aparecem, cada um com o seu rótulo.
async function campos() {
  await screen.findByTestId('perfil-dados');
  const valores = screen.getAllByRole('definition');
  return screen.getAllByRole('term').map((termo, i) => [termo.textContent, valores[i].textContent]);
}

// Só a tela, com um ApiClient escolhido pelo teste (sem o AppShell por perto).
function renderizar(apiClient, { estrito = false } = {}) {
  const tela = (
    <ServicesProvider services={{ apiClient }}>
      <Perfil />
    </ServicesProvider>
  );
  return render(estrito ? <StrictMode>{tela}</StrictMode> : tela);
}

describe('Perfil', () => {
  it('mostra nome, e-mail e pontuação em lista de descrição (AC5.1.1)', async () => {
    abrirPerfil();

    expect(await campos()).toEqual([
      ['Nome', 'Ana'],
      ['E-mail', 'ana@exemplo.com'],
      ['Pontuação', '12'],
    ]);
    expect(titulo()).toBeInTheDocument();
    for (const valor of screen.getAllByRole('definition').slice(0, 2)) {
      expect(valor).toHaveClass('text-break');
    }
  });

  it('carregando em 1 s, demora aos 5 s e erro aos 60 s (NFR1.1 a NFR1.3)', async () => {
    vi.useFakeTimers();
    server.use(http.get(`${API}/users/me`, () => new Promise(() => {})));
    abrirPerfil();
    expect(titulo()).toBeInTheDocument();

    await avancarRelogio(900);
    expect(screen.queryByTestId('estado-carregando')).not.toBeInTheDocument();
    await avancarRelogio(300);
    expect(screen.getByTestId('estado-carregando')).toHaveTextContent('Carregando…');
    await avancarRelogio(4000);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();
    await avancarRelogio(55000);
    expect(screen.getByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });

  it('"Tentar de novo" repete a chamada e leva o foco ao título (NFR4.2)', async () => {
    let chamadas = 0;
    server.use(
      http.get(`${API}/users/me`, () => {
        chamadas += 1;
        return chamadas === 1
          ? HttpResponse.json({ name: 'Ana', score: 'muitos' })
          : HttpResponse.json(USER_PROFILE);
      }),
    );
    const { user } = abrirPerfil();
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_TEXT);
    expect(screen.queryByTestId('perfil-dados')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(titulo()).toHaveFocus();
    expect(await campos()).toHaveLength(3);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(chamadas).toBe(2);
  });

  it('marcação no nome aparece literal e campos extras não aparecem (NFR5.6, NFR5.9)', async () => {
    server.use(
      http.get(`${API}/users/me`, () =>
        HttpResponse.json({ ...USER_PROFILE, name: '<b>x</b>', password: 'segredo-guardado' }),
      ),
    );
    abrirPerfil();

    expect(await screen.findByText('<b>x</b>')).toBeInTheDocument();
    expect(screen.getByTestId('perfil-dados').querySelector('b')).toBeNull();
    expect(screen.queryByText(/segredo-guardado/)).not.toBeInTheDocument();
  });

  it('nada do perfil é gravado no navegador nem escrito no console (NFR5.1)', async () => {
    const consoles = ['log', 'info', 'warn', 'error', 'debug'].map((nome) =>
      vi.spyOn(console, nome),
    );
    abrirPerfil();

    await screen.findByText(USER_PROFILE.email);

    expect(Object.keys(window.localStorage)).toEqual([TOKEN_KEY]);
    expect(window.sessionStorage).toHaveLength(0);
    expect(screen.getByTestId('rota-atual').textContent).toBe('/perfil');
    for (const spy of consoles) expect(spy).not.toHaveBeenCalled();
  });

  it('a resposta e os avisos de uma chamada substituída são ignorados', async () => {
    // No modo estrito o efeito roda duas vezes; a primeira chamada termina depois da segunda.
    let chamadas = 0;
    let atrasadaTerminou = false;
    const apiClient = {
      request: async ({ onState }) => {
        chamadas += 1;
        if (chamadas > 1) return { ok: true, data: USER_PROFILE };
        await depois(30);
        onState('slow');
        await depois(10);
        atrasadaTerminou = true;
        return { ok: false, kind: 'unavailable' };
      },
    };

    renderizar(apiClient, { estrito: true });
    expect(await screen.findByText(USER_PROFILE.email)).toBeInTheDocument();
    await act(() => depois(35));
    expect(screen.queryByText(SLOW_TEXT)).not.toBeInTheDocument();
    await act(() => depois(30));

    expect(chamadas).toBe(2);
    expect(atrasadaTerminou).toBe(true);
    expect(screen.getByText(USER_PROFILE.email)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('session-expired não vira erro da tela (NFR5.4)', async () => {
    let chamadas = 0;
    renderizar({
      request: async () => {
        chamadas += 1;
        return { ok: false, kind: 'session-expired' };
      },
    });
    await waitFor(() => expect(chamadas).toBe(1));
    await act(() => depois(20));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByTestId('tentar-de-novo')).not.toBeInTheDocument();
    expect(screen.queryByTestId('perfil-dados')).not.toBeInTheDocument();
  });
});
