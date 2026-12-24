import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { lerVersiculos, mudarVersiculo, VERSICULOS_KEY } from './versiculosGuardados.js';

const TEXTO = 'No princípio Deus criou os céus e a terra.';
const abrir = async () => {
  const tela = renderApp({ route: '/biblia/G%C3%AAnesis/1' });
  await tela.user.click(await screen.findByText(TEXTO));
  return tela;
};
const bloquear = () =>
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('bloqueado');
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('tocar em um versículo', () => {
  it('abre as opções abaixo dele e tocar de novo fecha', async () => {
    const { user } = await abrir();
    expect(screen.getByRole('group', { name: 'Opções de Gênesis 1:1' })).toBeInTheDocument();
    await user.click(screen.getByText(TEXTO));
    expect(screen.queryByTestId('versiculo-opcoes')).not.toBeInTheDocument();
  });

  it('marca com cor, troca e retira; a marca continua na próxima visita', async () => {
    const { user, unmount } = await abrir();
    const versiculo = () => screen.getAllByTestId('versiculo')[0];
    await user.click(screen.getByRole('button', { name: 'Amarelo' }));
    expect(versiculo()).toHaveAttribute('data-cor', 'amarelo');
    await user.click(screen.getByRole('button', { name: 'Verde' }));
    expect(screen.getByRole('button', { name: 'Verde' })).toHaveAttribute('aria-pressed', 'true');
    unmount();

    const { user: depois } = await abrir();
    expect(versiculo()).toHaveAttribute('data-cor', 'verde');
    await depois.click(screen.getByRole('button', { name: 'Verde' }));
    expect(versiculo()).not.toHaveAttribute('data-cor');
    expect(lerVersiculos()).toEqual([]);
  });

  it('pelo teclado: o número abre, Esc fecha e devolve o foco', async () => {
    const { user } = renderApp({ route: '/biblia/G%C3%AAnesis/1' });
    const numero = await screen.findByRole('button', { name: 'Versículo 1, opções' });
    numero.focus();
    await user.keyboard('{Enter}');
    expect(numero).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('versiculo-opcoes')).not.toBeInTheDocument();
    expect(numero).toHaveFocus();
  });

  it('copia com a referência e avisa quando não dá', async () => {
    const { user } = await abrir();
    const escrever = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce();
    await user.click(screen.getByRole('button', { name: 'Copiar' }));
    expect(escrever).toHaveBeenCalledWith(`${TEXTO} (Gênesis 1:1)`);
    expect(await screen.findByText('Copiado.')).toBeInTheDocument();
    escrever.mockRejectedValueOnce(new Error('negado'));
    await user.click(screen.getByRole('button', { name: 'Copiar' }));
    expect(await screen.findByText('Não foi possível copiar.')).toBeInTheDocument();
  });

  it('navegador que recusa guardar: diz isso e não finge que marcou', async () => {
    const { user } = await abrir();
    bloquear();
    await user.click(screen.getByRole('button', { name: 'Rosa' }));
    expect(screen.getByText('Este navegador não deixou guardar.')).toBeInTheDocument();
    expect(screen.getAllByTestId('versiculo')[0]).not.toHaveAttribute('data-cor');
  });
});

describe('Meus versículos', () => {
  it('mostra o que foi guardado, volta ao versículo e permite retirar', async () => {
    const { user } = await abrir();
    await user.click(screen.getByTestId('versiculo-guardar'));
    expect(screen.getByTestId('versiculo-guardar')).toHaveTextContent('Deixar de guardar');
    await user.click(screen.getByTestId('meus-versiculos'));

    const lista = screen.getByRole('list', { name: 'Versículos' });
    expect(within(lista).getByText(TEXTO)).toBeInTheDocument();
    expect(within(lista).getByRole('link', { name: 'Gênesis 1:1' })).toHaveAttribute(
      'href',
      '/biblia/G%C3%AAnesis/1#v1',
    );
    await user.click(screen.getByRole('button', { name: 'Retirar Gênesis 1:1' }));
    expect(screen.getByRole('heading', { name: 'Meus versículos', level: 1 })).toHaveFocus();
    expect(screen.getByText(/Nada por aqui ainda/)).toBeInTheDocument();
  });

  it('se não der para retirar, o versículo continua na lista', async () => {
    mudarVersiculo({ livro: 'João', capitulo: 3, versiculo: 16, texto: 'x' }, { cor: 'azul' });
    const { user } = renderApp({ route: '/meus-versiculos' });
    bloquear();
    await user.click(screen.getByRole('button', { name: 'Retirar João 3:16' }));
    expect(screen.getByText('Não deu certo. Tente de novo.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'João 3:16' })).toBeInTheDocument();
  });

  it.each(['{quebrado', '{}', '[null,{"livro":"João"}]'])('ignora o que não reconhece: %s', (s) => {
    window.localStorage.setItem(VERSICULOS_KEY, s);
    expect(lerVersiculos()).toEqual([]);
  });
});
