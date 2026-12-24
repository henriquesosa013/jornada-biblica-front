import { useState } from 'react';
import { Link } from 'react-router-dom';
import { lerLeitura } from '../bible/leituraGuardada.js';
import { linkBiblia } from '../bible/localizacao.js';

/** Atalho para o último capítulo aberto neste navegador. Sem leitura guardada, não aparece. */
export default function ContinuarLendo() {
  const [leitura] = useState(lerLeitura);
  if (!leitura) return null;
  const { livro, capitulo } = leitura;

  return (
    <section
      className="inicio-bloco inicio-continuar"
      aria-labelledby="titulo-continuar"
      data-testid="inicio-continuar"
    >
      <h2 id="titulo-continuar">Continuar lendo</h2>
      <p className="mb-0">Você parou em</p>
      <p className="inicio-capitulo text-break">{`${livro} ${capitulo}`}</p>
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
