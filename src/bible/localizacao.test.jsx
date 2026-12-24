import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import {
  lerLocalizacaoBiblia,
  linkBiblia,
  restanteDoCaminho,
  vizinhosDoCapitulo,
} from './localizacao.js';

const SEM_ESCOLHA = { livro: null, capitulo: null };

// Passa o endereço pelo roteador de verdade e lê o caminho como a área faz.
function lerPeloRoteador(endereco) {
  function Sonda() {
    return (
      <output data-testid="lido">
        {JSON.stringify(lerLocalizacaoBiblia(restanteDoCaminho(useLocation().pathname)))}
      </output>
    );
  }
  render(
    <MemoryRouter initialEntries={[endereco]}>
      <Routes>
        <Route path="/biblia/*" element={<Sonda />} />
      </Routes>
    </MemoryRouter>,
  );
  return JSON.parse(screen.getByTestId('lido').textContent);
}

describe('lerLocalizacaoBiblia', () => {
  it('lê /biblia, /biblia/<livro> e /biblia/<livro>/<n>', () => {
    expect(lerLocalizacaoBiblia('')).toEqual(SEM_ESCOLHA);
    expect(lerLocalizacaoBiblia(undefined)).toEqual(SEM_ESCOLHA);
    expect(lerLocalizacaoBiblia('Gênesis')).toEqual({ livro: 'Gênesis', capitulo: null });
    expect(lerLocalizacaoBiblia('1 Samuel/3')).toEqual({ livro: '1 Samuel', capitulo: 3 });
    expect(lerLocalizacaoBiblia('Salmos/119/')).toEqual({ livro: 'Salmos', capitulo: 119 });
  });

  it('troca %2F por / no nome do livro e não decodifica de novo', () => {
    expect(lerLocalizacaoBiblia('A%2FB/2')).toEqual({ livro: 'A/B', capitulo: 2 });
    // `%25` já chegou decodificado pelo roteador: o `%` é do nome, não uma sequência a decodificar.
    expect(lerLocalizacaoBiblia('100%25/1')).toEqual({ livro: '100%25', capitulo: 1 });
    expect(lerLocalizacaoBiblia('%E0%A4%A')).toEqual({ livro: '%E0%A4%A', capitulo: null });
  });

  it.each(['abc', '0', '-1', '1.5', '01', '99999999999999999', '1e3', ' 1'])(
    'capítulo inválido "%s" vale como sem capítulo, mantendo o livro',
    (capitulo) => {
      expect(lerLocalizacaoBiblia(`Gênesis/${capitulo}`)).toEqual({
        livro: 'Gênesis',
        capitulo: null,
      });
    },
  );

  it('livro vazio ou mais de dois trechos valem como sem escolha', () => {
    expect(lerLocalizacaoBiblia('/3')).toEqual(SEM_ESCOLHA);
    expect(lerLocalizacaoBiblia('//3')).toEqual(SEM_ESCOLHA);
    expect(lerLocalizacaoBiblia('a/1/x')).toEqual(SEM_ESCOLHA);
    expect(lerLocalizacaoBiblia('a//1')).toEqual(SEM_ESCOLHA);
  });

  it('restanteDoCaminho decodifica uma vez, mantém %2F e tolera % solto', () => {
    expect(restanteDoCaminho('/biblia')).toBe('');
    expect(restanteDoCaminho('/biblia/')).toBe('');
    expect(restanteDoCaminho('/Biblia/1%20Samuel/3')).toBe('1 Samuel/3');
    expect(restanteDoCaminho('/biblia/A%2FB/3')).toBe('A%2FB/3');
    expect(restanteDoCaminho('/biblia/100%2525/3')).toBe('100%25/3');
    expect(restanteDoCaminho('/biblia/%E0%A4%A/3')).toBe('%E0%A4%A/3');
  });

  it('linkBiblia monta o endereço com o nome codificado', () => {
    expect(linkBiblia()).toBe('/biblia');
    expect(linkBiblia(null, 3)).toBe('/biblia');
    expect(linkBiblia('1 Samuel')).toBe('/biblia/1%20Samuel');
    expect(linkBiblia('1 Samuel', 3)).toBe('/biblia/1%20Samuel/3');
    expect(linkBiblia('A/B', 2)).toBe('/biblia/A%2FB/2');
  });

  it.each(['1 Samuel', 'Gênesis', 'Cantares & Co/Sub 100%', '<b>x</b>', 'a?b#c', '100%'])(
    'ida e volta do link pelo roteador devolve o mesmo livro: %s',
    (livro) => {
      expect(lerPeloRoteador(linkBiblia(livro, 7))).toEqual({ livro, capitulo: 7 });
    },
  );
});

describe('vizinhosDoCapitulo', () => {
  it('no meio devolve anterior e próximo pela posição na lista', () => {
    expect(vizinhosDoCapitulo([1, 2, 3], 2)).toEqual({ anterior: 1, proximo: 3 });
  });

  it('nas pontas devolve null do lado que não existe', () => {
    expect(vizinhosDoCapitulo([1, 2, 3], 1)).toEqual({ anterior: null, proximo: 2 });
    expect(vizinhosDoCapitulo([1, 2, 3], 3)).toEqual({ anterior: 2, proximo: null });
  });

  it('com um só capítulo, com lacuna e com capítulo fora da lista', () => {
    expect(vizinhosDoCapitulo([5], 5)).toEqual({ anterior: null, proximo: null });
    expect(vizinhosDoCapitulo([1, 2, 5, 9], 5)).toEqual({ anterior: 2, proximo: 9 });
    expect(vizinhosDoCapitulo([1, 2, 3], 7)).toEqual({ anterior: null, proximo: null });
    expect(vizinhosDoCapitulo([1, 2, 3], null)).toEqual({ anterior: null, proximo: null });
    expect(vizinhosDoCapitulo([], 1)).toEqual({ anterior: null, proximo: null });
  });
});
