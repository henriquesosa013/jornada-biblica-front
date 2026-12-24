import { useState } from 'react';
import { APARENCIAS, guardarAparencia, lerAparencia } from '../shared/aparencia.js';

const ROTULOS = { automatica: 'Automática', claro: 'Clara', escuro: 'Escura' };

/** Escolha entre tela clara e escura. "Automática" segue o aparelho. */
export default function Aparencia() {
  const [escolha, setEscolha] = useState(lerAparencia);

  function mudar(nova) {
    setEscolha(nova);
    guardarAparencia(nova);
  }

  return (
    <fieldset className="aparencia" data-testid="aparencia">
      <legend>Aparência</legend>
      <div className="aparencia-opcoes">
        {APARENCIAS.map((valor) => (
          <label key={valor}>
            <input
              type="radio"
              name="aparencia"
              className="visually-hidden"
              value={valor}
              checked={escolha === valor}
              onChange={() => mudar(valor)}
            />
            {ROTULOS[valor]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
