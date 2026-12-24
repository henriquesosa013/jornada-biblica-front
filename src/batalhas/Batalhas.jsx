import { useCallback, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import AbasDaComunidade from '../app/AbasDaComunidade.jsx';
import { falta } from '../shared/datas.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import './batalhas.css';
import { carregarBatalhas, recusarBatalha } from './batalhasApi.js';
import { RESULTADOS } from './textos.js';

function detalhe(batalha) {
  if (batalha.situacao === 'encerrada') {
    return batalha.resultado === 'sem-resultado'
      ? RESULTADOS['sem-resultado']
      : `${RESULTADOS[batalha.resultado] ?? ''} ${batalha.acertos} a ${batalha.adversarioAcertos}`;
  }
  if (batalha.situacao === 'esperando') return `A outra pessoa tem ${falta(batalha.prazo)}.`;
  if (batalha.respondidas > 0) {
    return `Você parou na pergunta ${batalha.respondidas + 1}. Tem ${falta(batalha.prazo)}.`;
  }
  return `${batalha.fuiDesafiado ? 'Desafiou você.' : 'Você desafiou.'} Tem ${falta(batalha.prazo)}.`;
}

function Grupo({ titulo, batalhas, children }) {
  if (batalhas.length === 0) return null;
  return (
    <section className="bloco">
      <h2>{titulo}</h2>
      <ul className="lista-calma">
        {batalhas.map((batalha) => (
          <li key={batalha.id} className="linha-acao" data-testid={`batalha-${batalha.situacao}`}>
            <span className="text-break">
              <strong>{batalha.adversario}</strong>
              <br />
              <span className="nota">{detalhe(batalha)}</span>
            </span>
            {children(batalha)}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Batalhas: placar, as que esperam a pessoa jogar, as que esperam o amigo e as encerradas. */
export default function Batalhas() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarBatalhas(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  const tituloRef = useRef(null);

  async function recusar(id) {
    await executar(id, () => recusarBatalha(apiClient, id));
    tituloRef.current?.focus();
    await recarregar();
  }

  const recusavel = (batalha) =>
    batalha.podeRecusar ? (
      <BotaoComConfirmacao
        rotulo={`${batalha.fuiDesafiado ? 'Recusar' : 'Cancelar'} a batalha com ${batalha.adversario}`}
        pergunta={batalha.fuiDesafiado ? 'Recusar o desafio?' : 'Cancelar o desafio?'}
        confirmar={batalha.fuiDesafiado ? 'Sim, recusar' : 'Sim, cancelar'}
        onConfirmar={() => recusar(batalha.id)}
        disabled={ocupada !== null}
        testId="recusar-batalha"
      >
        {batalha.fuiDesafiado ? 'Recusar' : 'Cancelar'}
      </BotaoComConfirmacao>
    ) : null;

  const com = (situacao) => dados.batalhas.filter((b) => b.situacao === situacao);

  return (
    <section
      className="tela-estreita"
      aria-labelledby="titulo-batalhas"
      data-testid="tela-batalhas"
    >
      <AbasDaComunidade />
      <h1 id="titulo-batalhas" tabIndex={-1} ref={tituloRef}>
        Batalhas
      </h1>
      <p>
        Você e um amigo respondem as mesmas 5 perguntas, cada um quando puder. São até 2 minutos em
        cada uma. Ganha quem acertar mais; se empatar, ganha quem foi mais rápido.
      </p>
      <Button as={Link} to="/amigos" data-testid="ir-desafiar">
        Desafiar um amigo
      </Button>
      <div className="mt-4">
        {falha ? (
          <AvisoNaTela variant="error">
            {falha === 'conflict' ? 'Essa batalha já começou.' : 'Não deu certo. Tente de novo.'}
          </AvisoNaTela>
        ) : null}
        <EstadoDaChamada
          esboco="lista"
          state={estado}
          onRetry={() => {
            tituloRef.current?.focus();
            tentarDeNovo();
          }}
        >
          {dados ? (
            <>
              <dl className="placar" data-testid="placar">
                {[
                  ['Vitórias', dados.placar.vitorias],
                  ['Empates', dados.placar.empates],
                  ['Derrotas', dados.placar.derrotas],
                ].map(([nome, total]) => (
                  <div key={nome}>
                    <dt>{nome}</dt>
                    <dd>{total}</dd>
                  </div>
                ))}
              </dl>
              {dados.batalhas.length === 0 ? <p>Nenhuma batalha ainda.</p> : null}
              <Grupo titulo="Sua vez de jogar" batalhas={com('jogar')}>
                {(batalha) => (
                  <div className="acoes">
                    <Button
                      as={Link}
                      to={`/batalhas/${batalha.id}`}
                      aria-label={`Jogar contra ${batalha.adversario}`}
                      data-testid="jogar"
                    >
                      {batalha.respondidas > 0 ? 'Continuar' : 'Jogar'}
                    </Button>
                    {recusavel(batalha)}
                  </div>
                )}
              </Grupo>
              <Grupo titulo="Esperando a outra pessoa" batalhas={com('esperando')}>
                {recusavel}
              </Grupo>
              <Grupo titulo="Encerradas" batalhas={com('encerrada')}>
                {(batalha) => (
                  <Link
                    to={`/batalhas/${batalha.id}`}
                    className="link-toque"
                    aria-label={`Ver a batalha com ${batalha.adversario}`}
                  >
                    Ver
                  </Link>
                )}
              </Grupo>
            </>
          ) : null}
        </EstadoDaChamada>
      </div>
    </section>
  );
}
