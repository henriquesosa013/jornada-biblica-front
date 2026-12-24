import { Button } from 'react-bootstrap';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import CaixaDeResultado from './CaixaDeResultado.jsx';

const resolvida = (fasePergunta) =>
  fasePergunta === 'respondida' || fasePergunta === 'ja-respondida';

function rotuloDoBotao(fasePergunta, ultima) {
  if (!resolvida(fasePergunta)) return 'Responder';
  return ultima ? 'Ver resultado' : 'Próxima pergunta';
}

// Estado do envio mostrado abaixo do botão. O `loading` de 1 s é ignorado: o botão já diz
// "Enviando…" desde o clique (NFR1.1, NFR1.2).
function estadoDoEnvio(fasePergunta, aviso) {
  if (fasePergunta === 'falhou') return 'error';
  if (fasePergunta === 'enviando' && aviso === 'slow') return 'slow';
  return 'ready';
}

/**
 * Uma pergunta da rodada (T6): posição, progresso, alternativas, retorno e botão de ação. Só mostra
 * o que recebe; as chamadas e o foco são da QuizArea.
 */
export default function PerguntaAtual({
  pergunta,
  posicao,
  total,
  escolha,
  fasePergunta,
  certa,
  resultado,
  aviso,
  onEscolher,
  onResponder,
  onAvancar,
  onTentarDeNovo,
  tituloRef,
  caixaRef,
  botaoRef,
}) {
  const travada = fasePergunta !== 'escolhendo';
  const respondida = fasePergunta === 'respondida';
  const enviando = fasePergunta === 'enviando';
  const falhou = fasePergunta === 'falhou';

  function marcas(indice) {
    const lista = [];
    if (!respondida) return lista;
    if (indice === certa) lista.push({ icone: '✓', texto: 'Certa' });
    if (indice === escolha) {
      lista.push({ icone: indice === certa ? null : '✕', texto: 'Sua resposta' });
    }
    return lista;
  }

  function classeDa(indice) {
    if (respondida && indice === certa) return 'quiz-alternativa quiz-certa';
    if (indice !== escolha) return 'quiz-alternativa';
    return `quiz-alternativa ${respondida ? 'quiz-errada' : 'quiz-escolhida'}`;
  }

  function acionar() {
    if (resolvida(fasePergunta)) onAvancar();
    else if (fasePergunta === 'escolhendo') onResponder();
    // Em `enviando` e `falhou` o botão fica na tela, para não perder o foco, e não faz nada.
  }

  return (
    <div data-testid="quiz-pergunta">
      <h2 className="quiz-posicao" tabIndex={-1} ref={tituloRef} data-testid="quiz-posicao">
        Pergunta {posicao + 1} de {total}
      </h2>
      <progress
        className="barra-progresso quiz-progresso"
        value={posicao + 1}
        max={total}
        aria-label="Progresso da rodada"
      />

      <fieldset className="quiz-alternativas">
        <legend className="quiz-texto">{pergunta.question}</legend>
        {pergunta.answers.map((texto, indice) => (
          // A lista de alternativas não muda de ordem: o índice é a identidade (e o que se envia).
          <label key={indice} className={classeDa(indice)}>
            <input
              type="radio"
              name={`alternativa-${pergunta._id}`}
              value={indice}
              checked={escolha === indice}
              // `aria-disabled` e não `disabled`: segue na ordem de Tab e sem opacidade (NFR4.1).
              aria-disabled={travada || undefined}
              onChange={() => onEscolher(indice)}
              data-testid={`quiz-alternativa-${indice}`}
            />
            <span className="quiz-texto">{texto}</span>
            {marcas(indice).map((marca) => (
              <span key={marca.texto} className="quiz-marca">
                {marca.icone ? <span aria-hidden="true">{marca.icone} </span> : null}
                {marca.texto}
              </span>
            ))}
          </label>
        ))}
      </fieldset>

      {resolvida(fasePergunta) ? (
        <CaixaDeResultado
          variante={respondida ? resultado : 'ja-respondida'}
          textoDaCerta={certa === null ? null : pergunta.answers[certa]}
          caixaRef={caixaRef}
        />
      ) : null}

      <Button
        ref={botaoRef}
        type="button"
        variant="primary"
        className="quiz-botao mb-3"
        disabled={fasePergunta === 'escolhendo' && escolha === null}
        aria-disabled={enviando || falhou || undefined}
        onClick={acionar}
        data-testid="quiz-acao"
      >
        {enviando ? (
          <span data-testid="quiz-enviando">Enviando…</span>
        ) : (
          rotuloDoBotao(fasePergunta, posicao === total - 1)
        )}
      </Button>

      <EstadoDaChamada state={estadoDoEnvio(fasePergunta, aviso)} onRetry={onTentarDeNovo} />
    </div>
  );
}
