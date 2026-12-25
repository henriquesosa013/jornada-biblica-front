import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

it('a Privacidade abre pelo cadastro, sem conta, e não aparece no rodapé', async () => {
  const { user } = renderApp({ route: '/criar-conta' });
  expect(screen.getByTestId('rodape')).not.toHaveTextContent('Privacidade');
  await user.click(screen.getByTestId('link-privacidade'));
  expect(screen.getByTestId('tela-privacidade')).toHaveTextContent('Como apagar');
  expect(document.title).toBe('Privacidade | Jornada Bíblica');
});
