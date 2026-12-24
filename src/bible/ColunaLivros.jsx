import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import useMostrarAtual from './useMostrarAtual.js';

/**
 * Coluna Livros: lista rolável de livros. O nome do livro entra como texto, sem alteração
 * (NFR5.6). O livro atual leva `aria-current="true"` e uma marca além da cor (NFR4.1).
 */
export default function ColunaLivros({
  estado,
  livros,
  livroAtual,
  progresso = {},
  onEscolher,
  onRetry,
  tituloRef,
}) {
  const colunaRef = useMostrarAtual(estado === 'ready', livroAtual);

  return (
    <section
      ref={colunaRef}
      aria-labelledby="coluna-livros-titulo"
      className="bible-column bible-column-livros bible-column-scroll"
      data-testid="coluna-livros"
    >
      <h2 id="coluna-livros-titulo" className="h5" tabIndex={-1} ref={tituloRef}>
        Livros
      </h2>
      <EstadoDaChamada
        esboco="lista"
        state={estado}
        onRetry={onRetry}
        emptyText="Nenhum livro encontrado."
      >
        <ul className="list-unstyled mb-0" aria-labelledby="coluna-livros-titulo">
          {livros.map((nome, indice) => {
            const atual = nome === livroAtual;
            const leitura = progresso[nome];
            return (
              <li key={`${indice}-${nome}`}>
                <button
                  type="button"
                  className="bible-item"
                  aria-current={atual ? 'true' : undefined}
                  onClick={() => onEscolher(nome)}
                  data-testid={`livro-${nome}`}
                >
                  {nome}
                  {atual ? (
                    <span className="bible-mark" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                  {leitura ? (
                    <span className="bible-lidos">
                      {leitura.lidos.length >= leitura.total
                        ? 'Livro lido'
                        : `${leitura.lidos.length} de ${leitura.total} lidos`}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </EstadoDaChamada>
    </section>
  );
}
