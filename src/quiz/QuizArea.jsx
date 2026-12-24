import { useEffect, useReducer, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import PerguntaAtual from './PerguntaAtual.jsx';
import './quiz.css';
import { carregarRodada, enviarResposta } from './quizApi.js';
import ResultadoDaRodada from './ResultadoDaRodada.jsx';
import { contarResultados, reduzirRodada, rodadaInicial } from './rodada.js';

/**
 * Área do Quiz (T6 e T7), protegida por login. A rodada vive só em memória: sair da tela ou
 * recarregar começa outra (AC1.3.3). `session-expired` não muda nada aqui, porque a base já está
 * levando a Entrar (NFR5.4).
 */
export default function QuizArea() {
  const { apiClient } = useServices();
  const [estado, despachar] = useReducer(reduzirRodada, undefined, () => rodadaInicial());
  const { rodada, fase, perguntas, posicao, fasePergunta, escolha, certa, resultados, aviso } =
    estado;

  // Envio único (NFR1.4, NFR5.10): a trava vale na hora, sem esperar a próxima renderização.
  const travaRef = useRef(false);

  // Foco (NFR4.2): quem muda a tela anota o destino; o efeito abaixo o aplica depois de desenhar.
  const destinoRef = useRef(null);
  const tituloRef = useRef(null);
  const perguntaRef = useRef(null);
  const caixaRef = useRef(null);
  const botaoRef = useRef(null);
  const fimRef = useRef(null);

  useEffect(() => {
    const destino = destinoRef.current;
    if (destino === null) return;
    destinoRef.current = null;
    const alvos = {
      titulo: tituloRef,
      pergunta: perguntaRef,
      caixa: caixaRef,
      botao: botaoRef,
      fim: fimRef,
    };
    alvos[destino].current?.focus();
  });

  // Carrega a rodada. A limpeza descarta a chamada substituída (modo estrito, saída da tela).
  useEffect(() => {
    let cancelado = false;
    const agir = (acao) => {
      if (!cancelado) despachar({ ...acao, rodada, posicao: 0 });
    };

    carregarRodada(apiClient, { onState: (state) => agir({ type: 'aviso', estado: state }) }).then(
      (result) => {
        if (cancelado) return;
        if (result.ok) {
          // Só quando a pessoa pediu a rodada (não na abertura) e não saiu do título.
          if (rodada > 1 && document.activeElement === tituloRef.current) {
            destinoRef.current = 'pergunta';
          }
          agir({ type: 'rodada-carregada', perguntas: result.data });
        } else if (result.kind !== 'session-expired') {
          agir({ type: 'rodada-falhou' });
        }
      },
      () => agir({ type: 'rodada-falhou' }),
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient, rodada]);

  // O POST só sai daqui, chamado por um clique: nunca de um efeito, e sem repetição automática.
  async function enviar() {
    if (travaRef.current || escolha === null) return;
    travaRef.current = true;
    const pergunta = perguntas[posicao];
    const marca = { rodada, posicao };
    const falhar = () => despachar({ type: 'envio-falhou', ...marca });
    // Vindo de "Tentar de novo", o botão acionado some: o foco vai para o botão de ação.
    if (fasePergunta === 'falhou') destinoRef.current = 'botao';
    despachar({ type: 'enviar' });

    try {
      const result = await enviarResposta(
        apiClient,
        { questionid: pergunta._id, answer: escolha },
        {
          alternativas: pergunta.answers.length,
          onState: (state) => despachar({ type: 'aviso', estado: state, ...marca }),
        },
      );
      if (result.ok) {
        destinoRef.current = 'caixa';
        despachar({ type: 'respondida', ...result.data, ...marca });
      } else if (result.kind === 'already-answered') {
        destinoRef.current = 'caixa';
        despachar({ type: 'ja-respondida', ...marca });
      } else if (result.kind !== 'session-expired') {
        falhar();
      }
    } catch (error) {
      // Erro de código, não da API: a pergunta nunca fica presa em "enviando".
      console.error('Erro inesperado no envio da resposta.', error);
      falhar();
    } finally {
      travaRef.current = false;
    }
  }

  function avancar() {
    destinoRef.current = posicao === perguntas.length - 1 ? 'fim' : 'pergunta';
    despachar({ type: 'avancar' });
  }

  function pedirRodada(type) {
    destinoRef.current = 'titulo';
    despachar({ type });
  }

  const contagem = contarResultados(resultados);

  return (
    <section className="tela-estreita" aria-labelledby="titulo-quiz" data-testid="tela-quiz">
      <h1 id="titulo-quiz" tabIndex={-1} ref={tituloRef}>
        Quiz
      </h1>
      {fase === 'carregando' || fase === 'erro-rodada' ? (
        <EstadoDaChamada
          esboco="lista"
          state={fase === 'erro-rodada' ? 'error' : (aviso ?? 'pendente')}
          onRetry={() => pedirRodada('tentar-carregar')}
        />
      ) : null}

      {/* A região fica sempre na tela para o leitor de tela anunciar o que entrar nela. */}
      <div aria-live="polite">
        {fase === 'sem-perguntas' ? (
          <div data-testid="quiz-sem-perguntas">
            <p>Você já respondeu todas as perguntas. Que tal ler um capítulo?</p>
            <Button as={Link} to="/biblia" variant="primary" data-testid="quiz-ir-biblia">
              Ir para a Bíblia
            </Button>
          </div>
        ) : null}
      </div>

      {fase === 'jogando' ? (
        <PerguntaAtual
          pergunta={perguntas[posicao]}
          posicao={posicao}
          total={perguntas.length}
          escolha={escolha}
          fasePergunta={fasePergunta}
          certa={certa}
          resultado={resultados[posicao]}
          aviso={aviso}
          onEscolher={(indice) => despachar({ type: 'escolher', indice })}
          onResponder={enviar}
          onAvancar={avancar}
          onTentarDeNovo={enviar}
          tituloRef={perguntaRef}
          caixaRef={caixaRef}
          botaoRef={botaoRef}
        />
      ) : null}

      {fase === 'resultado' ? (
        <ResultadoDaRodada
          apiClient={apiClient}
          acertos={contagem.acertos}
          contadas={contagem.contadas}
          fora={contagem.fora}
          onJogarDeNovo={() => pedirRodada('jogar-de-novo')}
          tituloRef={fimRef}
        />
      ) : null}
    </section>
  );
}
