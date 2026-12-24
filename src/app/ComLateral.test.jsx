import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { guardarLeitura } from '../bible/leituraGuardada.js';
import { renderApp } from '../test/renderApp.jsx';

const lateral = (nome) => within(screen.getByRole('complementary', { name: nome }));

describe('ao lado das telas de uma coluna', () => {
  it('Entrar mostra um recado com a cena', () => {
    renderApp({ route: '/entrar' });
    expect(lateral('Recado').getByText('Que bom ver você de novo')).toBeInTheDocument();
  });

  it('sem leitura guardada, sugere um capítulo; com leitura, continua de onde parou', () => {
    const { unmount } = renderApp({ route: '/meus-versiculos' });
    expect(lateral('Sua leitura').getByRole('link', { name: 'Ler Salmos 23' })).toHaveAttribute(
      'href',
      '/biblia/Salmos/23',
    );
    unmount();
    guardarLeitura({ livro: 'João', capitulo: 3 });
    renderApp({ route: '/meus-versiculos' });
    expect(lateral('Sua leitura').getByText('João 3')).toBeInTheDocument();
  });

  it('a página inicial e a leitura já ocupam a largura toda: sem lateral', () => {
    for (const route of ['/', '/biblia']) {
      const { unmount } = renderApp({ route });
      expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
      unmount();
    }
  });
});
