import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './bible.css';
import { linkBiblia } from './localizacao.js';
import { CORES, lerVersiculos, mudarVersiculo } from './versiculosGuardados.js';

const nomeDaCor = (cor) => CORES.find(({ id }) => id === cor)?.nome.toLowerCase();

/** Os versículos guardados e marcados neste navegador. Não pede conta. */
export default function MeusVersiculos() {
  const [lista, setLista] = useState(lerVersiculos);
  const [recado, setRecado] = useState(null);
  const tituloRef = useRef(null);

  function retirar(item, referencia) {
    const { lista: nova, salvou } = mudarVersiculo(item, { cor: null, guardado: false });
    setLista(nova);
    setRecado(salvou ? `${referencia} retirado.` : 'Não deu certo. Tente de novo.');
    // O botão acionado some; o foco vai para o título.
    if (salvou) tituloRef.current?.focus();
  }

  return (
    <section
      className="tela-estreita"
      aria-labelledby="titulo-versiculos"
      data-testid="tela-versiculos"
    >
      <h1 id="titulo-versiculos" tabIndex={-1} ref={tituloRef}>
        Meus versículos
      </h1>
      <p role="status">{recado}</p>
      {lista.length === 0 ? (
        <>
          <p>
            Nada por aqui ainda. Na leitura, toque em um versículo para marcar com cor ou guardar.
          </p>
          <Link to="/biblia" className="btn btn-primary">
            Ler a Bíblia
          </Link>
        </>
      ) : (
        <>
          <p className="nota">Ficam guardados só neste aparelho.</p>
          <ul className="lista-calma" aria-label="Versículos">
            {lista.map((item) => {
              const { livro, capitulo, versiculo, texto, cor } = item;
              const referencia = `${livro} ${capitulo}:${versiculo}`;
              return (
                <li key={referencia}>
                  <blockquote className="meu-versiculo" data-cor={cor ?? undefined}>
                    {texto}
                  </blockquote>
                  <div className="linha-acao">
                    <Link
                      to={`${linkBiblia(livro, capitulo)}#v${versiculo}`}
                      className="link-toque text-break"
                    >
                      {referencia}
                    </Link>
                    {cor ? (
                      <span className="visually-hidden">{`Marcado de ${nomeDaCor(cor)}`}</span>
                    ) : null}
                    <button
                      type="button"
                      className="botao-texto"
                      aria-label={`Retirar ${referencia}`}
                      onClick={() => retirar(item, referencia)}
                    >
                      Retirar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
