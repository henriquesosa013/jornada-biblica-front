import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { tituloDe } from './useTituloDaAba.js';

it.each([
  ['/', 'Jornada Bíblica'],
  ['/biblia', 'Bíblia | Jornada Bíblica'],
  ['/biblia/1%20Samuel', '1 Samuel | Jornada Bíblica'],
  ['/biblia/Salmos/23', 'Salmos 23 | Jornada Bíblica'],
  ['/feed', 'Feed | Jornada Bíblica'],
  ['/batalhas/abc', 'Batalha | Jornada Bíblica'],
  ['/painel/pessoas', 'Painel | Jornada Bíblica'],
  ['/nada', 'Jornada Bíblica'],
])('a aba em %s diz "%s"', (caminho, titulo) => {
  expect(tituloDe(caminho)).toBe(titulo);
});

it('o título acompanha a troca de tela', async () => {
  const { user } = renderApp();
  expect(document.title).toBe('Jornada Bíblica');
  await user.click(screen.getByTestId('menu-entrar'));
  expect(document.title).toBe('Entrar | Jornada Bíblica');
});
