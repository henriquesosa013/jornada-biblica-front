import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import Compartilhar from './Compartilhar.jsx';

const botao = () => screen.getByRole('button', { name: 'Compartilhar' });
afterEach(() => {
  delete navigator.share;
});

it('sem o compartilhar do aparelho, copia e avisa', async () => {
  const user = userEvent.setup();
  render(<Compartilhar texto="Jesus chorou. João 11:35" />);
  await user.click(botao());
  expect(screen.getByRole('status')).toHaveTextContent('Copiado.');
  expect(await navigator.clipboard.readText()).toBe('Jesus chorou. João 11:35');
});

it('com o compartilhar do aparelho: fechar a janela não é erro, falhar é', async () => {
  const user = userEvent.setup();
  navigator.share = vi
    .fn()
    .mockRejectedValueOnce(new DOMException('fechou', 'AbortError'))
    .mockRejectedValueOnce(new Error('falhou'));
  render(<Compartilhar texto="x" />);
  await user.click(botao());
  expect(navigator.share).toHaveBeenCalledWith({ text: 'x' });
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
  await user.click(botao());
  expect(screen.getByRole('status')).toHaveTextContent('Não foi possível copiar.');
});

it('o versículo do dia leva ao capítulo dele', async () => {
  const { user } = renderApp();
  await user.click(await screen.findByRole('link', { name: 'Ler o capítulo' }));
  expect(screen.getByTestId('rota-atual')).toHaveTextContent('/biblia/Salmos/23');
});
