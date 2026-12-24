import { useEffect, useMemo, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import AbasDaComunidade from '../app/AbasDaComunidade.jsx';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { LIMITE, montarRanking } from './classificacao.js';
import Podio from './Podio.jsx';
import './ranking.css';
import { carregarMeuId, carregarRanking } from './rankingApi.js';

// Mesmo desenho do Perfil: o resultado guardado leva a tentativa a que pertence, e a resposta de
// uma chamada substituída é ignorada.
function useRanking(apiClient) {
  const [tentativa, setTentativa] = useState(0);
  const [guardado, setGuardado] = useState(null);
  const [meuId, setMeuId] = useState(null);

  useEffect(() => {
    let cancelado = false;
    const guardar = (resto) => {
      if (!cancelado) setGuardado({ tentativa, ...resto });
    };

    carregarRanking(apiClient, { onState: (estado) => guardar({ estado }) }).then(
      (result) => {
        if (result.ok) {
          guardar({ estado: result.data.length > 0 ? 'ready' : 'empty', pessoas: result.data });
        } else if (result.kind !== 'session-expired') {
          // `session-expired`: a base já está levando a Entrar; aqui nada muda.
          guardar({ estado: 'error' });
        }
      },
      () => guardar({ estado: 'error' }),
    );

    // Saber quem é a pessoa só serve para destacar a linha dela: sem isso, a lista aparece igual.
    carregarMeuId(apiClient).then(
      (result) => {
        if (result.ok && !cancelado) setMeuId(result.data);
      },
      () => {},
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient, tentativa]);

  const atual = guardado?.tentativa === tentativa ? guardado : null;
  return {
    estado: atual?.estado ?? 'pendente',
    pessoas: atual?.pessoas,
    meuId,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
  };
}

function Linha({ pessoa }) {
  return (
    <tr
      className={pessoa.voce ? 'linha-voce' : undefined}
      data-testid={pessoa.voce ? 'ranking-voce' : 'ranking-linha'}
    >
      <td>{pessoa.posicao}º</td>
      <th scope="row" className="text-break">
        {pessoa.nome}
        {pessoa.voce ? ' (você)' : null}
      </th>
      <td className="text-end">{pessoa.pontos}</td>
    </tr>
  );
}

function Tabela({ pessoas, meuId }) {
  const { linhas, minhaLinhaFora } = useMemo(() => montarRanking(pessoas, meuId), [pessoas, meuId]);
  return (
    <>
      <Podio pessoas={linhas} />
      {pessoas.length > LIMITE ? <p>As {LIMITE} primeiras pessoas.</p> : null}
      <Table className="tabela-calma" aria-labelledby="titulo-ranking" data-testid="ranking-tabela">
        <thead>
          <tr>
            <th scope="col">Posição</th>
            <th scope="col">Nome</th>
            <th scope="col" className="text-end">
              Pontos
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((pessoa) => (
            <Linha key={pessoa.id} pessoa={pessoa} />
          ))}
        </tbody>
        {minhaLinhaFora ? (
          <tfoot>
            <Linha pessoa={minhaLinhaFora} />
          </tfoot>
        ) : null}
      </Table>
    </>
  );
}

/** Tela Ranking, protegida por login: as pessoas com mais pontos no quiz. */
export default function Ranking() {
  const { apiClient } = useServices();
  const { estado, pessoas, meuId, tentarDeNovo } = useRanking(apiClient);
  const tituloRef = useRef(null);

  function repetir() {
    // O botão acionado some; o foco vai para o título antes.
    tituloRef.current?.focus();
    tentarDeNovo();
  }

  return (
    <section className="tela-estreita" aria-labelledby="titulo-ranking" data-testid="tela-ranking">
      <AbasDaComunidade />
      <h1 id="titulo-ranking" tabIndex={-1} ref={tituloRef} data-testid="ranking-titulo">
        Ranking
      </h1>
      <EstadoDaChamada
        esboco="lista"
        state={estado}
        onRetry={repetir}
        emptyText="Ninguém pontuou ainda."
      >
        {pessoas ? <Tabela pessoas={pessoas} meuId={meuId} /> : null}
      </EstadoDaChamada>
    </section>
  );
}
