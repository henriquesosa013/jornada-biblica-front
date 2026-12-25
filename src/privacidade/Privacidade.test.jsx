import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

it('a Privacidade abre pelo rodapé, sem conta, e também está no cadastro', async () => {
  const { user } = renderApp({ route: '/criar-conta' });
  expect(screen.getByTestId('link-privacidade')).toHaveAttribute('href', '/privacidade');
  await user.click(screen.getByTestId('rodape-privacidade'));
  expect(screen.getByTestId('tela-privacidade')).toHaveTextContent('Como apagar');
  expect(document.title).toBe('Privacidade | Jornada Bíblica');
});
