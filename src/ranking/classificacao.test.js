import { describe, expect, it } from 'vitest';
import { classificar, montarRanking } from './classificacao.js';

const pessoa = (id, pontos) => ({ id, nome: `Pessoa ${id}`, pontos });
const resumo = (linhas) => linhas.map((p) => `${p.posicao}:${p.id}`);

describe('classificar', () => {
  it('ordena por pontos, e quem empata divide a posição', () => {
    const lista = [pessoa('a', 1), pessoa('b', 5), pessoa('c', 3), pessoa('d', 3)];
    expect(resumo(classificar(lista))).toEqual(['1:b', '2:c', '2:d', '4:a']);
    expect(lista[0].id).toBe('a');
  });

  it('lista vazia continua vazia', () => {
    expect(classificar([])).toEqual([]);
  });
});

describe('montarRanking', () => {
  const lista = [pessoa('a', 9), pessoa('b', 7), pessoa('c', 7), pessoa('d', 1)];

  it('marca só a linha de quem está logada', () => {
    const { linhas, minhaLinhaFora } = montarRanking(lista, 'b');
    expect(linhas.filter((p) => p.voce).map((p) => p.id)).toEqual(['b']);
    expect(minhaLinhaFora).toBeNull();
  });

  it('corta no limite e devolve à parte a linha de quem ficou fora', () => {
    const { linhas, minhaLinhaFora } = montarRanking(lista, 'd', 2);
    expect(resumo(linhas)).toEqual(['1:a', '2:b']);
    expect(minhaLinhaFora).toMatchObject({ id: 'd', posicao: 4, voce: true });
  });

  it('sem saber quem é a pessoa, não destaca ninguém', () => {
    const { linhas, minhaLinhaFora } = montarRanking(lista, null, 2);
    expect(linhas.some((p) => p.voce)).toBe(false);
    expect(minhaLinhaFora).toBeNull();
  });
});
