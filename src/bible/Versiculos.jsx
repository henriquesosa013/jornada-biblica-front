import { useRef, useState } from 'react';
import AcoesDoVersiculo from './AcoesDoVersiculo.jsx';
import { lerVersiculos, mesmoVersiculo, mudarVersiculo } from './versiculosGuardados.js';

/**
 * Os versículos de um capítulo. Tocar em qualquer parte de um deles abre as opções; pelo teclado, o
 * número é o botão. O texto entra como veio da API (NFR5.6). Quem usa passa `key` por capítulo,
 * para as opções não continuarem abertas no capítulo seguinte.
 */
export default function Versiculos({ livro, capitulo, versiculos }) {
  const [guardados, setGuardados] = useState(lerVersiculos);
  const [aberto, setAberto] = useState(null);
  const numeros = useRef({});

  function tocar(event, indice) {
    // Arrastar para selecionar um trecho não é tocar (`detail` 0 é o clique do teclado).
    if (event.detail !== 0 && window.getSelection()?.toString()) return;
    setAberto(aberto === indice ? null : indice);
  }

  return (
    <>
      {guardados.length === 0 ? (
        <p className="nota versiculo-dica">
          Toque em um versículo para marcar, guardar ou compartilhar.
        </p>
      ) : null}
      {versiculos.map(({ versiculo, texto }, indice) => {
        const este = { livro, capitulo, versiculo, texto };
        const { cor = null, guardado = false } =
          guardados.find((v) => mesmoVersiculo(v, este)) ?? {};
        return (
          <div key={`${versiculo}-${indice}`}>
            <p
              id={`v${versiculo}`}
              className="bible-verse"
              data-cor={cor ?? undefined}
              data-aberto={aberto === indice || undefined}
              onClick={(event) => tocar(event, indice)}
              data-testid="versiculo"
            >
              <button
                type="button"
                className="bible-verse-number"
                aria-label={`Versículo ${versiculo}, opções`}
                aria-expanded={aberto === indice}
                ref={(botao) => {
                  numeros.current[indice] = botao;
                }}
              >
                {versiculo}
              </button>{' '}
              <span>{texto}</span>
              {guardado ? (
                <span className="bible-guardado">
                  <span aria-hidden="true">★</span>
                  <span className="visually-hidden">(guardado)</span>
                </span>
              ) : null}
            </p>
            {aberto === indice ? (
              <AcoesDoVersiculo
                referencia={`${livro} ${capitulo}:${versiculo}`}
                texto={texto}
                cor={cor}
                guardado={guardado}
                onMudar={(mudanca) => {
                  const { lista, salvou } = mudarVersiculo(este, mudanca);
                  setGuardados(lista);
                  return salvou;
                }}
                onFechar={() => {
                  numeros.current[indice]?.focus();
                  setAberto(null);
                }}
              />
            ) : null}
          </div>
        );
      })}
    </>
  );
}
