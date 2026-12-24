import { act, render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServicesProvider } from '../shared/services.jsx';
import { SLOW_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import { renderApp } from '../test/renderApp.jsx';
import { API, server, VERSE_OF_DAY } from '../test/server.js';
import VersiculoDoDia from './VersiculoDoDia.jsx';

afterEach(() => {
  vi.useRealTimers();
});

const titulo = () => screen.queryByRole('heading', { name: 'Um versículo para você' });
const regiao = () => screen.getByTestId('versiculo-do-dia');
const avancarRelogio = (ms) => act(() => vi.advanceTimersByTimeAsync(ms));
const depois = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const responder = (resposta) => server.use(http.get(`${API}/bible/verseday`, resposta));

// Só o cartão, com um ApiClient escolhido pelo teste.
function renderizar(apiClient, { estrito = false } = {}) {
  const tela = (
    <ServicesProvider services={{ apiClient }}>
      <MemoryRouter>
        <VersiculoDoDia />
      </MemoryRouter>
    </ServicesProvider>
  );
  return render(estrito ? <StrictMode>{tela}</StrictMode> : tela);
}

describe('cartão do versículo', () => {
  it('a página inicial aparece completa com o versículo ainda pendente (NFR1.4)', () => {
    responder(() => new Promise(() => {}));

    renderApp();

    expect(screen.getByRole('heading', { name: 'Jornada Bíblica', level: 1 })).toBeInTheDocument();
    // Os botões da página inicial são links com papel de botão (React Bootstrap).
    expect(screen.getByRole('button', { name: 'Começar agora' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ler a Bíblia' })).toBeInTheDocument();
    expect(regiao()).toBeEmptyDOMElement();
  });

  it('mostra o título, o texto e a referência "livro capítulo:número" (AC4.1.1)', async () => {
    renderApp();

    expect(await screen.findByText(VERSE_OF_DAY.texto)).toHaveClass('text-break');
    expect(titulo()).toBeInTheDocument();
    expect(screen.getByText('Salmos 23:1')).toHaveClass('text-break');
    expect(screen.getByRole('region', { name: 'Um versículo para você' })).toBeInTheDocument();
  });

  it('o versículo pronto fica dentro da região aria-live, presente desde o começo (NFR4.3)', async () => {
    renderApp();
    const antes = regiao();
    expect(antes).toHaveAttribute('aria-live', 'polite');

    const texto = await screen.findByText(VERSE_OF_DAY.texto);

    expect(regiao()).toBe(antes);
    expect(antes).toContainElement(texto);
    expect(document.body).toHaveFocus();
  });

  it('marcação no texto e no livro aparece literal, nunca como código (NFR5.6)', async () => {
    responder(() =>
      HttpResponse.json({ ...VERSE_OF_DAY, book: '<i>Salmos</i>', texto: '<b>x</b>' }),
    );

    renderApp();

    expect(await screen.findByText('<b>x</b>')).toBeInTheDocument();
    expect(screen.getByText('<i>Salmos</i> 23:1')).toBeInTheDocument();
    expect(regiao().querySelector('b, i')).toBeNull();
  });

  it('nada antes de 1 s, "Carregando…" depois e o aviso de demora aos 5 s (NFR1.1, NFR1.2)', async () => {
    vi.useFakeTimers();
    responder(() => new Promise(() => {}));
    renderApp();

    await avancarRelogio(900);
    expect(regiao()).toBeEmptyDOMElement();
    await avancarRelogio(300);
    expect(within(regiao()).getByText('Carregando…')).toBeInTheDocument();
    await avancarRelogio(4000);
    expect(within(regiao()).getByText(SLOW_TEXT)).toBeInTheDocument();
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument();
  });

  it('falha, formato inválido e 60 s sem resposta deixam o lugar vazio (AC4.1.2, NFR1.3)', async () => {
    for (const resposta of [
      () => new HttpResponse(null, { status: 500 }),
      () => HttpResponse.json([]),
    ]) {
      let chamadas = 0;
      responder(() => {
        chamadas += 1;
        return resposta();
      });
      const tela = renderApp();
      await vi.waitFor(() => expect(chamadas).toBe(1));
      await act(() => depois(30));

      expect(regiao()).toBeEmptyDOMElement();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(screen.queryByTestId('tentar-de-novo')).not.toBeInTheDocument();
      tela.unmount();
    }

    vi.useFakeTimers();
    responder(() => new Promise(() => {}));
    renderApp();
    await avancarRelogio(59000);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();
    await avancarRelogio(1500);

    expect(regiao()).toBeEmptyDOMElement();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('a resposta e os avisos de uma chamada substituída são ignorados (NFR1.4)', async () => {
    // No modo estrito o efeito roda duas vezes; a primeira chamada termina depois da segunda.
    let chamadas = 0;
    let atrasadaTerminou = false;
    const apiClient = {
      request: async ({ onState }) => {
        chamadas += 1;
        if (chamadas > 1) return { ok: true, data: VERSE_OF_DAY };
        await depois(30);
        onState('slow');
        await depois(10);
        atrasadaTerminou = true;
        return { ok: false, kind: 'unavailable' };
      },
    };

    renderizar(apiClient, { estrito: true });
    expect(await screen.findByText(VERSE_OF_DAY.texto)).toBeInTheDocument();
    await act(() => depois(35));
    expect(screen.queryByText(SLOW_TEXT)).not.toBeInTheDocument();
    await act(() => depois(30));

    expect(chamadas).toBe(2);
    expect(atrasadaTerminou).toBe(true);
    expect(screen.getByText(VERSE_OF_DAY.texto)).toBeInTheDocument();
  });

  it('um erro de desenho no cartão não mostra nada e não derruba o resto da página', () => {
    const erros = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Sem o ServicesProvider, o desenho do cartão lança: é o erro que a proteção precisa segurar.
    render(
      <>
        <p>resto da página</p>
        <VersiculoDoDia />
      </>,
    );

    expect(screen.getByText('resto da página')).toBeInTheDocument();
    expect(screen.queryByTestId('versiculo-do-dia')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(erros).toHaveBeenCalledWith('Erro ao mostrar o versículo do dia.');
  });
});
