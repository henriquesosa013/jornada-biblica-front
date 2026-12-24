import { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import Lampadas from './Lampadas.jsx';
import { lerPontuacao } from './quizApi.js';

// Leitura da pontuação total, no mesmo padrão do `useApiList` da Bíblia: o resultado guardado leva
// a tentativa a que pertence, e a limpeza faz a resposta de uma chamada substituída ser ignorada
// (inclusive a primeira das duas execuções do modo estrito).
function usePontuacao(apiClient) {
  const [tentativa, setTentativa] = useState(0);
  const [guardado, setGuardado] = useState(null);

  useEffect(() => {
    let cancelado = false;
    const guardar = (resto) => {
      if (!cancelado) setGuardado({ tentativa, ...resto });
    };

    lerPontuacao(apiClient, { onState: (estado) => guardar({ estado }) }).then(
      (result) => {
        if (result.ok) guardar({ estado: 'ready', score: result.data.score });
        // `session-expired`: a base já está trocando de tela; aqui nada muda (NFR5.4).
        else if (result.kind !== 'session-expired') guardar({ estado: 'error' });
      },
      () => guardar({ estado: 'error' }),
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient, tentativa]);

  const atual = guardado?.tentativa === tentativa ? guardado : null;
  return {
    estado: atual?.estado ?? 'pendente',
    score: atual?.score,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
  };
}

function textoForaDaConta(fora) {
  return fora === 1
    ? '1 pergunta não entrou na contagem.'
    : `${fora} perguntas não entraram na contagem.`;
}

function recadoDe(acertos, contadas) {
  if (contadas === 0) return null;
  if (acertos === contadas) return 'Rodada perfeita!';
  if (acertos === 0) return 'Cada rodada ensina um pouco mais. Tente outra!';
  return 'Muito bem! Continue assim.';
}

/**
 * Fim da rodada (T7): acertos, perguntas fora da conta, pontuação total e os dois caminhos. A
 * pontuação só é pedida quando esta parte aparece, para incluir todas as respostas da rodada.
 */
export default function ResultadoDaRodada({
  apiClient,
  acertos,
  contadas,
  fora,
  onJogarDeNovo,
  tituloRef,
}) {
  const pontuacao = usePontuacao(apiClient);
  const recado = recadoDe(acertos, contadas);

  function tentarPontuacao() {
    // O botão acionado some; o foco vai para o título antes (NFR4.2).
    tituloRef.current?.focus();
    pontuacao.tentarDeNovo();
  }

  return (
    <div data-testid="quiz-resultado">
      <h2 className="quiz-posicao" tabIndex={-1} ref={tituloRef} data-testid="quiz-fim">
        Fim da rodada
      </h2>
      <div className="quiz-placar">
        <Lampadas acesas={acertos} total={contadas} />
        <p className="quiz-placar-acertos" data-testid="quiz-acertos">
          {contadas === 0
            ? 'Nenhuma pergunta entrou na contagem desta rodada.'
            : `Você acertou ${acertos} de ${contadas}`}
        </p>
        {recado ? (
          <p className="mb-0" data-testid="quiz-recado">
            {recado}
          </p>
        ) : null}
      </div>
      {fora > 0 ? <p data-testid="quiz-fora-da-conta">{textoForaDaConta(fora)}</p> : null}

      <div className="mb-4">
        <EstadoDaChamada state={pontuacao.estado} onRetry={tentarPontuacao}>
          <p className="mb-0" data-testid="quiz-pontuacao">
            Pontuação total: {pontuacao.score}
          </p>
        </EstadoDaChamada>
      </div>

      <div className="d-flex flex-wrap gap-3">
        <Button type="button" variant="primary" onClick={onJogarDeNovo} data-testid="quiz-jogar">
          Jogar de novo
        </Button>
        <Button as={Link} to="/" variant="outline-primary" data-testid="quiz-inicio">
          Voltar ao início
        </Button>
      </div>
    </div>
  );
}
