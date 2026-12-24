import { screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

const rota = () => decodeURIComponent(screen.getByTestId('rota-atual').textContent);
const passo = () => screen.getByTestId('tela-biblia').querySelector('.bible-grid').dataset.passo;
const larguraEstreita = (sim) => vi.stubGlobal('matchMedia', () => ({ matches: sim }));

beforeEach(() => {
  vi.stubGlobal('scrollTo', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Bíblia em passos', () => {
  it('em tela estreita, cada escolha leva o foco ao título do passo e volta ao topo', async () => {
    larguraEstreita(true);
    const { user } = renderApp({ route: '/biblia' });
    expect(passo()).toBe('livros');
    expect(window.scrollTo).not.toHaveBeenCalled();

    await user.click(await screen.findByTestId('livro-Gênesis'));
    expect(passo()).toBe('capitulos');
    expect(screen.getByText('Livro: Gênesis')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Capítulos' })).toHaveFocus();

    await user.click(await screen.findByTestId('capitulo-2'));
    expect(passo()).toBe('texto');
    expect(screen.getByTestId('titulo-texto')).toHaveFocus();
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
  });

  it('os links de trocar voltam um passo', async () => {
    larguraEstreita(true);
    const { user } = renderApp({ route: '/biblia/G%C3%AAnesis/1' });

    await user.click(screen.getByRole('link', { name: /Trocar de capítulo/ }));
    expect(rota()).toBe('/biblia/Gênesis');
    await user.click(screen.getByRole('link', { name: /Trocar de livro/ }));
    expect(rota()).toBe('/biblia');
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Livros' })).toHaveFocus());
  });

  it('no computador, escolher não tira o foco de onde a pessoa está', async () => {
    larguraEstreita(false);
    const { user } = renderApp({ route: '/biblia' });
    const livro = await screen.findByTestId('livro-Gênesis');

    await user.click(livro);

    expect(livro).toHaveFocus();
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
