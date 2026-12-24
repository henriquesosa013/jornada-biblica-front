import { Link } from 'react-router-dom';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';

const pontosEmTexto = (n) => (n === 1 ? '1 ponto' : `${n} pontos`);

function recado({ pontos, situacao }) {
  if (pontos === 0) return 'Responda à primeira pergunta e comece a pontuar.';
  if (!situacao) return 'Cada resposta certa vale 1 ponto.';
  if (!situacao.proxima) return 'Você está no topo do ranking!';
  const { faltam, posicao } = situacao.proxima;
  return `${faltam === 1 ? 'Falta' : 'Faltam'} ${pontosEmTexto(faltam)} para chegar ao ${posicao}º lugar.`;
}

/** "Seu progresso": pontos, posição e quanto falta para o próximo lugar. */
export default function Progresso({ estado, dados, onRetry }) {
  // Com 0 ponto o lugar não diz nada: numa lista toda zerada, seria "1º".
  const situacao = dados?.pontos > 0 ? dados.situacao : null;

  return (
    <section
      className="inicio-bloco inicio-progresso"
      aria-labelledby="titulo-progresso"
      data-testid="inicio-progresso"
    >
      <h2 id="titulo-progresso">Seu progresso</h2>
      <EstadoDaChamada esboco="lista" state={estado} onRetry={onRetry}>
        {dados ? (
          <>
            <dl className="inicio-numeros">
              <div>
                <dt>{dados.pontos === 1 ? 'Ponto' : 'Pontos'}</dt>
                <dd data-testid="progresso-pontos">{dados.pontos}</dd>
              </div>
              {situacao ? (
                <div>
                  <dt>Lugar entre {situacao.total}</dt>
                  <dd data-testid="progresso-posicao">{situacao.posicao}º</dd>
                </div>
              ) : null}
            </dl>
            {situacao?.proxima ? (
              <progress
                className="barra-progresso"
                value={dados.pontos}
                max={situacao.proxima.pontos}
                aria-label="Caminho até o próximo lugar"
              />
            ) : null}
            <p className="mb-0" data-testid="progresso-recado">
              {recado(dados)}
            </p>
            <Link to="/ranking" className="link-toque" data-testid="progresso-ranking">
              Ver o ranking
            </Link>
          </>
        ) : null}
      </EstadoDaChamada>
    </section>
  );
}
