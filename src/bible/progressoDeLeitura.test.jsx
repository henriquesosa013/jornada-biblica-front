import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { guardarLeitura } from './leituraGuardada.js';
import {
  lerProgresso,
  marcarCapitulo,
  PROGRESSO_KEY,
  resumoDaLeitura,
} from './progressoDeLeitura.js';

const em = (texto) => new Date(`${texto}T21:30:00`);
const ler = (capitulo, data) =>
  marcarCapitulo({ livro: 'Salmos', capitulo, total: 150 }, true, em(data)).progresso;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('dias seguidos', () => {
  it('conta um por dia, atravessa o mês e recomeça depois de um dia sem ler', () => {
    ler(1, '2026-01-30');
    ler(2, '2026-01-31');
    ler(3, '2026-01-31');
    expect(resumoDaLeitura(ler(4, '2026-02-01'), em('2026-02-01'))).toEqual({
      capitulos: 4,
      dias: 3,
    });
    // No dia seguinte a sequência ainda vale; dois dias depois, não.
    expect(resumoDaLeitura(lerProgresso(), em('2026-02-02')).dias).toBe(3);
    expect(resumoDaLeitura(lerProgresso(), em('2026-02-03')).dias).toBe(0);
    expect(ler(5, '2026-02-03').seguidos).toBe(1);
  });

  it('marcar o mesmo capítulo duas vezes conta uma; desmarcar o último tira o livro', () => {
    ler(1, '2026-01-30');
    expect(ler(1, '2026-01-30').livros.Salmos.lidos).toEqual([1]);
    const alvo = { livro: 'Salmos', capitulo: 1, total: 150 };
    expect(marcarCapitulo(alvo, false).progresso.livros).toEqual({});
  });

  it.each(['{quebrado', 'null', '{"livros":{"João":{"total":0}},"seguidos":"x"}'])(
    'ignora o que não reconhece: %s',
    (texto) => {
      window.localStorage.setItem(PROGRESSO_KEY, texto);
      expect(lerProgresso()).toEqual({ livros: {}, seguidos: 0, ultimoDia: null });
    },
  );
});

describe('na leitura', () => {
  it('"Marcar como lido" aparece nas três colunas e pode ser desfeito', async () => {
    const { user } = renderApp({ route: '/biblia/G%C3%AAnesis/1' });
    const botao = await screen.findByTestId('marcar-lido');
    expect(botao).toHaveTextContent('Marcar como lido');
    expect(screen.queryByTestId('progresso-do-livro')).not.toBeInTheDocument();

    await user.click(botao);
    expect(botao).toHaveTextContent('✓ Capítulo lido');
    expect(screen.getByRole('button', { name: 'Capítulo 1, lido' })).toBeInTheDocument();
    expect(screen.getByTestId('progresso-do-livro')).toHaveTextContent(/^1 de \d+ lidos$/);
    expect(screen.getByTestId('livro-Gênesis')).toHaveTextContent(/1 de \d+ lidos/);

    await user.click(botao);
    expect(screen.getByRole('button', { name: 'Capítulo 1' })).toBeInTheDocument();
    expect(lerProgresso().livros).toEqual({});
  });

  it('último capítulo do livro: comemora com uma frase', async () => {
    const { user } = renderApp({ route: '/biblia/G%C3%AAnesis/1' });
    await screen.findByTestId('marcar-lido');
    const numeros = screen
      .getAllByRole('button', { name: /^Capítulo \d+$/ })
      .map((b) => Number(b.textContent.match(/\d+/)[0]));
    for (const capitulo of numeros) {
      await user.click(screen.getByTestId(`capitulo-${capitulo}`));
      await user.click(await screen.findByTestId('marcar-lido'));
    }
    expect(screen.getByText('Você leu Gênesis inteiro!')).toBeInTheDocument();
    expect(screen.getByTestId('livro-Gênesis')).toHaveTextContent('Livro lido');
  });

  it('navegador que recusa guardar: avisa e não marca', async () => {
    const { user } = renderApp({ route: '/biblia/G%C3%AAnesis/1' });
    const botao = await screen.findByTestId('marcar-lido');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    await user.click(botao);
    expect(screen.getByText('Este navegador não deixou guardar.')).toBeInTheDocument();
    expect(botao).toHaveTextContent('Marcar como lido');
  });
});

it('a página inicial mostra o livro, o total e os dias seguidos', () => {
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  marcarCapitulo({ livro: 'Salmos', capitulo: 1, total: 150 }, true, ontem);
  marcarCapitulo({ livro: 'Salmos', capitulo: 2, total: 150 }, true);
  guardarLeitura({ livro: 'Salmos', capitulo: 2 });
  renderApp();
  expect(screen.getByRole('progressbar', { name: 'Leitura de Salmos' })).toHaveAttribute(
    'value',
    '2',
  );
  expect(screen.getByTestId('resumo-leitura')).toHaveTextContent(
    '2 capítulos lidos ao todo e 2 dias seguidos de leitura',
  );
});
