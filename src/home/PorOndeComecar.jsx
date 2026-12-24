import { Link } from 'react-router-dom';
import { linkBiblia } from '../bible/localizacao.js';

// Os nomes dos livros são os da API.
const CAMINHOS = [
  {
    id: 'paz',
    titulo: 'Paz para hoje',
    livro: 'Salmos',
    capitulo: 23,
    // Ramo de oliveira.
    icone: (
      <>
        <path d="M8 40C16 30 26 20 40 8" />
        <path d="M18 29c-8-1-11-6-10-12 7 0 11 4 10 12ZM27 20c-7-2-9-7-7-13 6 1 9 6 7 13ZM21 26c2 8 7 10 13 8-1-7-6-10-13-8ZM30 17c3 7 8 8 13 5-2-6-7-8-13-5Z" />
      </>
    ),
  },
  {
    id: 'sabedoria',
    titulo: 'Sabedoria para o dia a dia',
    livro: 'Provérbios',
    capitulo: 1,
    // Lâmpada de óleo.
    icone: (
      <>
        <path d="M6 28h28c2-4 6-6 9-6-1 9-8 16-17 16H18C11 38 6 34 6 28Z" />
        <path d="M43 18c-4-3-3-7 0-11 3 4 4 8 0 11ZM14 42h18M12 28c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
  },
  {
    id: 'jesus',
    titulo: 'Conhecer Jesus',
    livro: 'João',
    capitulo: 1,
    // Peixe dos primeiros cristãos.
    icone: <path d="M44 12C32 40 12 38 5 24 12 10 32 8 44 36" />,
  },
  {
    id: 'comeco',
    titulo: 'O começo de tudo',
    livro: 'Gênesis',
    capitulo: 1,
    // Sol nascendo.
    icone: (
      <>
        <path d="M12 34a12 12 0 0 1 24 0M4 34h40M12 41h24" />
        <path d="M24 8v7M8 16l5 5M40 16l-5 5" />
      </>
    ),
  },
];

/** "Por onde começar": quatro portas de entrada para a leitura. */
export default function PorOndeComecar() {
  return (
    <section aria-labelledby="titulo-comecar" data-testid="inicio-comecar">
      <h2 id="titulo-comecar">Por onde começar</h2>
      <ul className="inicio-caminhos">
        {CAMINHOS.map(({ id, titulo, livro, capitulo, icone }) => (
          <li key={id}>
            <Link
              to={linkBiblia(livro, capitulo)}
              className={`inicio-caminho inicio-caminho-${id}`}
              data-testid={`comecar-${id}`}
            >
              <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                {icone}
              </svg>
              <span className="inicio-caminho-texto">
                <span className="inicio-caminho-titulo">{titulo}</span>
                <span>{`${livro} ${capitulo}`}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
