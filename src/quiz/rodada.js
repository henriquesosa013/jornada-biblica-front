// Máquina de estados da rodada (functional-spec), como redutor puro (NFR1.4). Uma ação que não
// vale na fase atual é ignorada: o estado volta igual.
//
// Fases da rodada: carregando, jogando, sem-perguntas, erro-rodada, resultado.
// Fases da pergunta: escolhendo, enviando, respondida, falhou, ja-respondida.
//
// Toda ação que vem de uma chamada leva `rodada` e `posicao` do momento em que a chamada foi
// feita: se não baterem com o estado atual, a resposta chegou atrasada e não vale mais.

export function rodadaInicial(rodada = 1) {
  return {
    rodada,
    fase: 'carregando',
    perguntas: [],
    posicao: 0,
    fasePergunta: 'escolhendo',
    escolha: null,
    certa: null,
    resultados: [],
    aviso: null,
  };
}

const daChamadaAtual = (estado, acao) =>
  acao.rodada === estado.rodada && acao.posicao === estado.posicao;

const carregando = (estado, acao) => estado.fase === 'carregando' && daChamadaAtual(estado, acao);

const enviando = (estado, acao) =>
  estado.fase === 'jogando' && estado.fasePergunta === 'enviando' && daChamadaAtual(estado, acao);

export function reduzirRodada(estado, acao) {
  switch (acao.type) {
    case 'aviso':
      if (!carregando(estado, acao) && !enviando(estado, acao)) return estado;
      return { ...estado, aviso: acao.estado };

    case 'rodada-carregada':
      if (!carregando(estado, acao)) return estado;
      return {
        ...estado,
        fase: acao.perguntas.length === 0 ? 'sem-perguntas' : 'jogando',
        perguntas: acao.perguntas,
        aviso: null,
      };

    case 'rodada-falhou':
      if (!carregando(estado, acao)) return estado;
      return { ...estado, fase: 'erro-rodada', aviso: null };

    case 'tentar-carregar':
      return estado.fase === 'erro-rodada' ? rodadaInicial(estado.rodada + 1) : estado;

    case 'jogar-de-novo':
      return estado.fase === 'resultado' ? rodadaInicial(estado.rodada + 1) : estado;

    case 'escolher': {
      if (estado.fase !== 'jogando' || estado.fasePergunta !== 'escolhendo') return estado;
      // NFR5.9: só um índice que existe nas alternativas vira escolha (e, depois, envio).
      const total = estado.perguntas[estado.posicao].answers.length;
      if (!Number.isInteger(acao.indice) || acao.indice < 0 || acao.indice >= total) return estado;
      return { ...estado, escolha: acao.indice };
    }

    case 'enviar': {
      const podeEnviar =
        estado.fase === 'jogando' &&
        estado.escolha !== null &&
        (estado.fasePergunta === 'escolhendo' || estado.fasePergunta === 'falhou');
      return podeEnviar ? { ...estado, fasePergunta: 'enviando', aviso: null } : estado;
    }

    case 'respondida':
      if (!enviando(estado, acao)) return estado;
      return {
        ...estado,
        fasePergunta: 'respondida',
        // Quem acertou vê a própria escolha como certa, mesmo que a API não mande o índice.
        certa: acao.acertou ? estado.escolha : acao.certa,
        resultados: [...estado.resultados, acao.acertou ? 'acertou' : 'errou'],
        aviso: null,
      };

    case 'ja-respondida':
      if (!enviando(estado, acao)) return estado;
      return {
        ...estado,
        fasePergunta: 'ja-respondida',
        resultados: [...estado.resultados, 'fora-da-conta'],
        aviso: null,
      };

    case 'envio-falhou':
      if (!enviando(estado, acao)) return estado;
      return { ...estado, fasePergunta: 'falhou', aviso: null };

    case 'avancar': {
      const resolvida =
        estado.fasePergunta === 'respondida' || estado.fasePergunta === 'ja-respondida';
      if (estado.fase !== 'jogando' || !resolvida) return estado;
      if (estado.posicao === estado.perguntas.length - 1) return { ...estado, fase: 'resultado' };
      return {
        ...estado,
        posicao: estado.posicao + 1,
        fasePergunta: 'escolhendo',
        escolha: null,
        certa: null,
      };
    }

    default:
      return estado;
  }
}

/** "Você acertou X de N": perguntas fora da conta não entram nem em X nem em N. */
export function contarResultados(resultados) {
  const acertos = resultados.filter((item) => item === 'acertou').length;
  const fora = resultados.filter((item) => item === 'fora-da-conta').length;
  return { acertos, contadas: resultados.length - fora, fora };
}
