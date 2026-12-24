import { Link } from 'react-router-dom';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import useMostrarAtual from './useMostrarAtual.js';

/**
 * Coluna Capítulos: grade de botões numerados do livro aberto. Sem livro no endereço (`idle`),
 * mostra "Escolha um livro para começar.".
 */
export default function ColunaCapitulos({
  livro = null,
  estado,
  capitulos,
  capituloAtual,
  lidos = [],
  onEscolher,
  onRetry,
  voltarPara,
  tituloRef,
}) {
  const colunaRef = useMostrarAtual(estado === 'ready', capituloAtual);

  return (
    <section
      ref={colunaRef}
      aria-labelledby="coluna-capitulos-titulo"
      className="bible-column bible-column-capitulos bible-column-scroll"
      data-testid="coluna-capitulos"
    >
      {voltarPara ? (
        <Link
          to={voltarPara}
          className="bible-voltar bible-so-em-passos"
          data-testid="voltar-livros"
        >
          ‹ Trocar de livro
        </Link>
      ) : null}
      <h2 id="coluna-capitulos-titulo" className="h5" tabIndex={-1} ref={tituloRef}>
        Capítulos
      </h2>
      {livro === null ? null : <p className="bible-so-em-passos">{`Livro: ${livro}`}</p>}
      {estado === 'idle' ? (
        <p className="text-body-secondary mb-0" data-testid="capitulos-sem-livro">
          Escolha um livro para começar.
        </p>
      ) : (
        <EstadoDaChamada
          esboco="grade"
          state={estado}
          onRetry={onRetry}
          emptyText="Nenhum capítulo encontrado para este livro."
        >
          {lidos.length > 0 ? (
            <div className="bible-progresso" data-testid="progresso-do-livro">
              <p>{`${lidos.length} de ${capitulos.length} lidos`}</p>
              <progress
                className="barra-progresso"
                value={lidos.length}
                max={capitulos.length}
                aria-label={`Leitura de ${livro}`}
              />
            </div>
          ) : null}
          <div
            role="group"
            aria-labelledby="coluna-capitulos-titulo"
            className="bible-chapter-grid"
          >
            {capitulos.map((numero) => {
              const atual = numero === capituloAtual;
              const lido = lidos.includes(numero);
              return (
                <button
                  key={numero}
                  type="button"
                  className="bible-item bible-item-chapter"
                  data-lido={lido || undefined}
                  aria-label={`Capítulo ${numero}${lido ? ', lido' : ''}`}
                  aria-current={atual ? 'true' : undefined}
                  onClick={() => onEscolher(numero)}
                  data-testid={`capitulo-${numero}`}
                >
                  {numero}
                  {atual ? (
                    <span className="bible-mark" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </EstadoDaChamada>
      )}
    </section>
  );
}
