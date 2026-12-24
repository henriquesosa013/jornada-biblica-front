import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ColunaCapitulos from './ColunaCapitulos.jsx';
import ColunaLivros from './ColunaLivros.jsx';
import ColunaTexto from './ColunaTexto.jsx';

const SLOW_TEXT = 'A conexão está demorando. Aguarde um instante.';
const ERROR_TEXT = 'Não foi possível falar com o servidor.';

function livrosProps(extra = {}) {
  return {
    estado: 'ready',
    livros: ['Gênesis', 'Êxodo', '1 Samuel'],
    livroAtual: null,
    onEscolher: vi.fn(),
    onRetry: vi.fn(),
    ...extra,
  };
}

function capitulosProps(extra = {}) {
  return {
    estado: 'ready',
    capitulos: [1, 2, 3],
    capituloAtual: null,
    onEscolher: vi.fn(),
    onRetry: vi.fn(),
    ...extra,
  };
}

function textoProps(extra = {}) {
  return {
    livro: 'Gênesis',
    capitulo: 1,
    estado: 'ready',
    versiculos: [
      { versiculo: 1, texto: 'No princípio Deus criou os céus e a terra.' },
      { versiculo: 2, texto: 'A terra era sem forma e vazia.' },
    ],
    onRetry: vi.fn(),
    capitulos: [1, 2, 3],
    estadoCapitulos: 'ready',
    onNavegar: vi.fn(),
    tituloRef: { current: null },
    ...extra,
  };
}

describe('ColunaLivros', () => {
  it('lista os livros na ordem recebida, marca o atual e avisa a escolha', async () => {
    const props = livrosProps({ livroAtual: 'Êxodo' });
    render(<ColunaLivros {...props} />);
    const user = userEvent.setup();

    const lista = screen.getByRole('list', { name: 'Livros' });
    const nomes = within(lista)
      .getAllByRole('button')
      .map((botao) => botao.textContent);
    // A marca "✓" é decorativa: só o livro atual a tem.
    expect(nomes).toEqual(['Gênesis', 'Êxodo✓', '1 Samuel']);
    expect(screen.getByRole('button', { name: 'Êxodo' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Gênesis' })).not.toHaveAttribute('aria-current');

    await user.click(screen.getByRole('button', { name: '1 Samuel' }));
    expect(props.onEscolher).toHaveBeenCalledWith('1 Samuel');
  });

  it('mostra carregando, demora e vazio, cada um com o seu texto', () => {
    const { rerender } = render(<ColunaLivros {...livrosProps({ estado: 'loading' })} />);
    expect(screen.getByTestId('estado-carregando')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    rerender(<ColunaLivros {...livrosProps({ estado: 'slow' })} />);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();

    rerender(<ColunaLivros {...livrosProps({ estado: 'empty', livros: [] })} />);
    expect(screen.getByText('Nenhum livro encontrado.')).toBeInTheDocument();

    // `pendente` (antes de 1 s) não mostra indicador nem lista.
    rerender(<ColunaLivros {...livrosProps({ estado: 'pendente', livros: [] })} />);
    expect(screen.queryByTestId('estado-carregando')).not.toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('erro mostra o aviso com "Tentar de novo", que repete a chamada', async () => {
    const props = livrosProps({ estado: 'error', livros: [] });
    render(<ColunaLivros {...props} />);

    expect(screen.getByText(ERROR_TEXT)).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(props.onRetry).toHaveBeenCalledTimes(1);
  });

  it('nome de livro com marcação aparece como texto, sem virar HTML', () => {
    render(<ColunaLivros {...livrosProps({ livros: ['<b>x</b>', 'A & B'] })} />);

    expect(screen.getByRole('button', { name: '<b>x</b>' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'A & B' })).toBeInTheDocument();
    expect(document.querySelector('b')).toBeNull();
  });
});

describe('ColunaCapitulos', () => {
  it('sem livro escolhido mostra "Escolha um livro para começar." e nenhuma grade', () => {
    render(<ColunaCapitulos {...capitulosProps({ estado: 'idle', capitulos: [] })} />);

    expect(screen.getByText('Escolha um livro para começar.')).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('mostra a grade com o nome "Capítulo <n>", marca o atual e avisa a escolha', async () => {
    const props = capitulosProps({ capituloAtual: 2 });
    render(<ColunaCapitulos {...props} />);

    const grade = screen.getByRole('group', { name: 'Capítulos' });
    expect(within(grade).getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Capítulo 2' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Capítulo 1' })).not.toHaveAttribute('aria-current');

    await userEvent.setup().click(screen.getByRole('button', { name: 'Capítulo 3' }));
    expect(props.onEscolher).toHaveBeenCalledWith(3);
  });

  it('vazio, demora e erro têm texto próprio na coluna', async () => {
    const { rerender } = render(
      <ColunaCapitulos {...capitulosProps({ estado: 'empty', capitulos: [] })} />,
    );
    expect(screen.getByText('Nenhum capítulo encontrado para este livro.')).toBeInTheDocument();

    rerender(<ColunaCapitulos {...capitulosProps({ estado: 'slow', capitulos: [] })} />);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();

    const props = capitulosProps({ estado: 'error', capitulos: [] });
    rerender(<ColunaCapitulos {...props} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(props.onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('ColunaTexto', () => {
  it('sem capítulo mostra "Escolha um capítulo." e não mostra cabeçalho nem botões', () => {
    render(<ColunaTexto {...textoProps({ capitulo: null, estado: 'idle', versiculos: [] })} />);

    expect(screen.getByText('Escolha um capítulo.')).toBeInTheDocument();
    expect(screen.queryByTestId('titulo-texto')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Próximo capítulo' })).not.toBeInTheDocument();
  });

  it('mostra o cabeçalho, os versículos com o número e os botões de capítulo', () => {
    render(<ColunaTexto {...textoProps()} />);

    expect(screen.getByRole('heading', { name: 'Gênesis 1', level: 3 })).toHaveAttribute(
      'tabindex',
      '-1',
    );
    const versiculos = screen.getAllByTestId('versiculo');
    expect(versiculos.map((item) => item.textContent)).toEqual([
      '1 No princípio Deus criou os céus e a terra.',
      '2 A terra era sem forma e vazia.',
    ]);
    expect(screen.getByRole('button', { name: 'Capítulo anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Próximo capítulo' })).toBeEnabled();
  });

  it('o cabeçalho e os botões aparecem mesmo com o texto carregando, com erro ou vazio', async () => {
    const { rerender } = render(
      <ColunaTexto {...textoProps({ estado: 'loading', versiculos: [] })} />,
    );
    expect(screen.getByTestId('estado-carregando')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gênesis 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próximo capítulo' })).toBeInTheDocument();

    rerender(<ColunaTexto {...textoProps({ estado: 'empty', versiculos: [] })} />);
    expect(screen.getByText('Nenhum versículo encontrado para este capítulo.')).toBeInTheDocument();

    const props = textoProps({ estado: 'error', versiculos: [] });
    rerender(<ColunaTexto {...props} />);
    expect(screen.getByRole('heading', { name: 'Gênesis 1' })).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(props.onRetry).toHaveBeenCalledTimes(1);
  });

  it('texto com marcação aparece literal, sem alteração e sem virar HTML', () => {
    const texto = '  <b>x</b> & "aspas"  ';
    render(
      <ColunaTexto
        {...textoProps({ livro: '<i>Livro</i>', versiculos: [{ versiculo: 1, texto }] })}
      />,
    );

    expect(screen.getByRole('heading', { name: '<i>Livro</i> 1' })).toBeInTheDocument();
    expect(screen.getByTestId('versiculo').lastElementChild.textContent).toBe(texto);
    expect(document.querySelector('b, i')).toBeNull();
  });

  it('mostra todos os 176 versículos de um capítulo grande, na ordem recebida', () => {
    const versiculos = Array.from({ length: 176 }, (_, indice) => ({
      versiculo: indice + 1,
      texto: `Versículo ${indice + 1}`,
    }));
    render(<ColunaTexto {...textoProps({ livro: 'Salmos', capitulo: 119, versiculos })} />);

    const itens = screen.getAllByTestId('versiculo');
    expect(itens).toHaveLength(176);
    expect(itens[0]).toHaveTextContent('1 Versículo 1');
    expect(itens[175]).toHaveTextContent('176 Versículo 176');
  });
});
