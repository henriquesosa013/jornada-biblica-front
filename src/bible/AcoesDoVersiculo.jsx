import { useState } from 'react';
import { Button } from 'react-bootstrap';
import Compartilhar from './Compartilhar.jsx';
import { CORES } from './versiculosGuardados.js';

/** O que se pode fazer com o versículo tocado. Abre logo abaixo dele, sem cobrir o texto. */
export default function AcoesDoVersiculo({ referencia, texto, cor, guardado, onMudar, onFechar }) {
  const [recado, setRecado] = useState(null);
  const comReferencia = `${texto} (${referencia})`;

  function mudar(mudanca, feito) {
    setRecado(onMudar(mudanca) ? feito : 'Este navegador não deixou guardar.');
  }

  async function copiar() {
    setRecado(null);
    try {
      await navigator.clipboard.writeText(comReferencia);
      setRecado('Copiado.');
    } catch {
      setRecado('Não foi possível copiar.');
    }
  }

  return (
    <div
      className="versiculo-opcoes surge"
      role="group"
      aria-label={`Opções de ${referencia}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onFechar();
      }}
      data-testid="versiculo-opcoes"
    >
      <div className="versiculo-cores" role="group" aria-label="Marcar com cor">
        <span aria-hidden="true">Marcar</span>
        {CORES.map(({ id, nome }) => (
          <button
            key={id}
            type="button"
            className="versiculo-cor"
            data-cor={id}
            aria-label={nome}
            aria-pressed={cor === id}
            onClick={() =>
              cor === id
                ? mudar({ cor: null }, 'Marca retirada.')
                : mudar({ cor: id }, 'Versículo marcado.')
            }
          >
            {cor === id ? '✓' : ''}
          </button>
        ))}
      </div>
      <div className="acoes">
        <Button
          type="button"
          variant="primary"
          onClick={() =>
            guardado
              ? mudar({ guardado: false }, 'Retirado dos guardados.')
              : mudar({ guardado: true }, 'Guardado em Meus versículos.')
          }
          data-testid="versiculo-guardar"
        >
          {guardado ? 'Deixar de guardar' : 'Guardar'}
        </Button>
        <Button type="button" variant="outline-primary" onClick={copiar}>
          Copiar
        </Button>
        <Compartilhar texto={comReferencia} />
        <Button type="button" variant="outline-secondary" onClick={onFechar}>
          Fechar
        </Button>
      </div>
      <p className="mb-0" role="status">
        {recado}
      </p>
    </div>
  );
}
