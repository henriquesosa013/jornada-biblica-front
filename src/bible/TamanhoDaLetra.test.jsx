import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { LETRA_KEY, guardarLetra, lerLetra } from './letraGuardada.js';

const abrir = () => renderApp({ route: '/biblia/Gênesis/1' });
const letra = () => screen.getByTestId('versiculos').dataset.letra;

it('aumenta e diminui a letra, para nas pontas e lembra na próxima visita', async () => {
  const { user, unmount } = abrir();
  const mais = await screen.findByRole('button', { name: 'Aumentar a letra' });
  const menos = screen.getByRole('button', { name: 'Diminuir a letra' });
  expect(letra()).toBe('1');

  for (let i = 0; i < 5; i += 1) await user.click(mais);
  expect(letra()).toBe('4');
  expect(mais).toHaveAttribute('aria-disabled', 'true');
  expect(mais).toHaveFocus();

  await user.click(menos);
  unmount();
  abrir();
  expect(letra()).toBe('3');
});

it('valor estranho ou armazenamento bloqueado: letra padrão', () => {
  window.localStorage.setItem(LETRA_KEY, '9');
  expect(lerLetra()).toBe(1);
  for (const metodo of ['getItem', 'setItem']) {
    vi.spyOn(Storage.prototype, metodo).mockImplementation(() => {
      throw new Error('bloqueado');
    });
  }
  expect(lerLetra()).toBe(1);
  expect(() => guardarLetra(2)).not.toThrow();
});
