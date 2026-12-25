import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

it('há um ramo de cada lado, e nenhum na Bíblia', async () => {
  const { user } = renderApp({ route: '/entrar' });
  expect(screen.getAllByTestId('ramo')).toHaveLength(2);
  await user.click(screen.getByTestId('menu-biblia'));
  expect(screen.queryByTestId('ramo')).not.toBeInTheDocument();
});
