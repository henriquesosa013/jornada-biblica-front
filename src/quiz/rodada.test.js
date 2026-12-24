import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from '../test/server.js';
import { contarResultados, reduzirRodada, rodadaInicial } from './rodada.js';

const aplicar = (estado, ...acoes) => acoes.reduce(reduzirRodada, estado);

const marca = (estado) => ({ rodada: estado.rodada, posicao: estado.posicao });

const carregada = (perguntas = QUIZ_QUESTIONS, estado = rodadaInicial()) =>
  aplicar(estado, { type: 'rodada-carregada', perguntas, ...marca(estado) });

const enviandoCom = (indice, estado = carregada()) =>
  aplicar(estado, { type: 'escolher', indice }, { type: 'enviar' });

const respondida = (estado, acertou, certa = null) =>
  aplicar(estado, { type: 'respondida', acertou, certa, ...marca(estado) });

describe('redutor da rodada', () => {
  it('carregar leva a sem-perguntas com 0 e a jogando com 1 ou 3', () => {
    expect(rodadaInicial()).toMatchObject({ rodada: 1, fase: 'carregando' });
    expect(carregada([]).fase).toBe('sem-perguntas');
    for (const quantidade of [1, 3]) {
      const estado = carregada(QUIZ_QUESTIONS.slice(0, quantidade));
      expect(estado).toMatchObject({ fase: 'jogando', posicao: 0, fasePergunta: 'escolhendo' });
      expect(estado.perguntas).toHaveLength(quantidade);
    }
  });

  it('escolher guarda um índice válido e ignora o resto, inclusive fora de "escolhendo"', () => {
    const jogando = carregada();
    expect(aplicar(jogando, { type: 'escolher', indice: 3 }).escolha).toBe(3);
    for (const indice of [-1, 4, 1.5, '1', undefined]) {
      expect(aplicar(jogando, { type: 'escolher', indice })).toBe(jogando);
    }
    const travada = enviandoCom(1);
    expect(aplicar(travada, { type: 'escolher', indice: 0 })).toBe(travada);
    const carregando = rodadaInicial();
    expect(aplicar(carregando, { type: 'escolher', indice: 0 })).toBe(carregando);
  });

  it('enviar sem escolha não muda nada; depois de falhar, reenvia a mesma escolha', () => {
    const jogando = carregada();
    expect(aplicar(jogando, { type: 'enviar' })).toBe(jogando);

    const enviando = enviandoCom(2);
    expect(enviando.fasePergunta).toBe('enviando');
    expect(aplicar(enviando, { type: 'enviar' })).toBe(enviando);

    const falhou = aplicar(enviando, { type: 'envio-falhou', ...marca(enviando) });
    expect(falhou).toMatchObject({ fasePergunta: 'falhou', escolha: 2, resultados: [] });
    expect(aplicar(falhou, { type: 'enviar' })).toMatchObject({
      fasePergunta: 'enviando',
      escolha: 2,
    });
  });

  it('acerto marca a escolha como certa; erro usa a certa da API ou nenhuma', () => {
    expect(respondida(enviandoCom(1), true)).toMatchObject({
      fasePergunta: 'respondida',
      certa: 1,
      resultados: ['acertou'],
    });
    expect(respondida(enviandoCom(1), false, 3)).toMatchObject({
      certa: 3,
      resultados: ['errou'],
    });
    expect(respondida(enviandoCom(1), false).certa).toBeNull();
  });

  it('"já respondida" fica fora da conta de X de N', () => {
    const enviando = enviandoCom(0);
    const estado = aplicar(enviando, { type: 'ja-respondida', ...marca(enviando) });

    expect(estado).toMatchObject({
      fasePergunta: 'ja-respondida',
      resultados: ['fora-da-conta'],
    });
    expect(contarResultados(['acertou', 'fora-da-conta', 'errou'])).toEqual({
      acertos: 1,
      contadas: 2,
      fora: 1,
    });
  });

  it('avançar limpa a pergunta seguinte e a última leva ao resultado', () => {
    let estado = carregada(QUIZ_QUESTIONS.slice(0, 2));
    expect(aplicar(estado, { type: 'avancar' })).toBe(estado);

    estado = aplicar(respondida(enviandoCom(1, estado), false, 0), { type: 'avancar' });
    expect(estado).toMatchObject({
      fase: 'jogando',
      posicao: 1,
      fasePergunta: 'escolhendo',
      escolha: null,
      certa: null,
    });

    estado = aplicar(respondida(enviandoCom(0, estado), true), { type: 'avancar' });
    expect(estado.fase).toBe('resultado');
    expect(estado.resultados).toEqual(['errou', 'acertou']);
  });

  it('ação atrasada, de outra rodada ou de outra posição, é ignorada', () => {
    const enviando = enviandoCom(1);
    const atrasadas = [
      { type: 'respondida', acertou: true, certa: 1 },
      { type: 'ja-respondida' },
      { type: 'envio-falhou' },
      { type: 'aviso', estado: 'slow' },
    ];
    for (const acao of atrasadas) {
      expect(aplicar(enviando, { ...acao, rodada: 0, posicao: 0 })).toBe(enviando);
      expect(aplicar(enviando, { ...acao, rodada: 1, posicao: 1 })).toBe(enviando);
    }
    const segunda = rodadaInicial(2);
    expect(
      aplicar(segunda, { type: 'rodada-carregada', perguntas: [], rodada: 1, posicao: 0 }),
    ).toBe(segunda);
    expect(aplicar(segunda, { type: 'rodada-falhou', rodada: 1, posicao: 0 })).toBe(segunda);
    expect(aplicar(segunda, { type: 'aviso', estado: 'slow', ...marca(segunda) }).aviso).toBe(
      'slow',
    );
  });

  it('jogar de novo e tentar carregar zeram tudo e sobem o número da rodada', () => {
    const fim = aplicar(respondida(enviandoCom(0, carregada([QUIZ_QUESTIONS[0]])), true), {
      type: 'avancar',
    });
    expect(aplicar(fim, { type: 'tentar-carregar' })).toBe(fim);
    expect(aplicar(fim, { type: 'jogar-de-novo' })).toEqual(rodadaInicial(2));

    const erro = aplicar(rodadaInicial(), { type: 'rodada-falhou', rodada: 1, posicao: 0 });
    expect(erro.fase).toBe('erro-rodada');
    expect(aplicar(erro, { type: 'jogar-de-novo' })).toBe(erro);
    expect(aplicar(erro, { type: 'tentar-carregar' })).toEqual(rodadaInicial(2));
    expect(aplicar(erro, { type: 'desconhecida' })).toBe(erro);
  });
});
