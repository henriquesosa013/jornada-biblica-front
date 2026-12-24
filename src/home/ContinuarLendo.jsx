import { useState } from 'react';
import { Link } from 'react-router-dom';
import { lerLeitura } from '../bible/leituraGuardada.js';
import { lerProgresso, resumoDaLeitura } from '../bible/progressoDeLeitura.js';
import { linkBiblia } from '../bible/localizacao.js';

/** Atalho para o último capítulo aberto neste navegador, com o progresso da leitura. Sem leitura guardada, não aparece. */
export default function ContinuarLendo() {
  const [leitura] = useState(lerLeitura);
  const [progresso] = useState(lerProgresso);
  if (!leitura) return null;
  const { livro, capitulo } = leitura;
  const doLivro = progresso.livros[livro];
  const { capitulos, dias } = resumoDaLeitura(progresso);

  return (
    <section
      className="inicio-bloco inicio-continuar"
      aria-labelledby="titulo-continuar"
      data-testid="inicio-continuar"
    >
      <h2 id="titulo-continuar">Continuar lendo</h2>
      <p className="mb-0">Você parou em</p>
      <p className="inicio-capitulo text-break">{`${livro} ${capitulo}`}</p>
      {doLivro ? (
        <div className="inicio-leitura">
          <progress
            className="barra-progresso"
            value={doLivro.lidos.length}
            max={doLivro.total}
            aria-label={`Leitura de ${livro}`}
          />
          <p className="mb-0">{`${doLivro.lidos.length} de ${doLivro.total} capítulos lidos`}</p>
        </div>
      ) : null}
      {capitulos > (doLivro?.lidos.length ?? 0) || dias > 1 ? (
        <p data-testid="resumo-leitura">
          {capitulos === 1 ? '1 capítulo lido ao todo' : `${capitulos} capítulos lidos ao todo`}
          {dias > 1 ? ` e ${dias} dias seguidos de leitura` : ''}
        </p>
      ) : null}
      <Link
        to={linkBiblia(livro, capitulo)}
        className="btn btn-claro"
        data-testid="continuar-leitura"
      >
        Continuar
      </Link>
    </section>
  );
}
