import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

it('o rodapé fica fora do conteúdo principal, em todas as telas', () => {
  renderApp({ route: '/entrar' });
  expect(screen.getByRole('contentinfo')).toHaveTextContent('Salmos 119:105');
  expect(screen.getByRole('main')).not.toContainElement(screen.getByTestId('rodape'));
});
