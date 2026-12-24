import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { APARENCIA_KEY, aplicarAparencia, lerAparencia } from '../shared/aparencia.js';
import { renderApp } from '../test/renderApp.jsx';

const raiz = document.documentElement;
afterEach(() => {
  aplicarAparencia('automatica');
  document.head.innerHTML = '';
});

describe('rodapé', () => {
  it('fica fora do conteúdo principal, em todas as telas', () => {
    renderApp({ route: '/entrar' });
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Salmos 119:105');
    expect(screen.getByRole('main')).not.toContainElement(screen.getByTestId('rodape'));
  });

  it('a aparência escolhida vale na hora e continua na próxima visita', async () => {
    const { user, unmount } = renderApp();
    expect(screen.getByRole('radio', { name: 'Automática' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Escura' }));
    expect(raiz).toHaveAttribute('data-aparencia', 'escuro');
    unmount();

    expect(lerAparencia()).toBe('escuro');
    const { user: depois } = renderApp();
    expect(screen.getByRole('radio', { name: 'Escura' })).toBeChecked();
    await depois.click(screen.getByRole('radio', { name: 'Automática' }));
    expect(raiz).not.toHaveAttribute('data-aparencia');
  });
});

describe('aparência', () => {
  it('a cor da barra do navegador acompanha a escolha e volta no automático', () => {
    document.head.innerHTML =
      '<meta name="theme-color" content="#fff" media="(prefers-color-scheme: light)">' +
      '<meta name="theme-color" content="#000" media="(prefers-color-scheme: dark)">';
    const medias = () => [...document.head.children].map((meta) => meta.getAttribute('media'));
    const antes = medias();
    aplicarAparencia('escuro');
    expect(medias()).toEqual(['not all', 'all']);
    aplicarAparencia('claro');
    expect(medias()).toEqual(['all', 'not all']);
    aplicarAparencia('automatica');
    expect(medias()).toEqual(antes);
  });

  it('valor estranho ou armazenamento bloqueado: segue o aparelho', () => {
    window.localStorage.setItem(APARENCIA_KEY, 'roxo');
    expect(lerAparencia()).toBe('automatica');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    expect(lerAparencia()).toBe('automatica');
  });
});
