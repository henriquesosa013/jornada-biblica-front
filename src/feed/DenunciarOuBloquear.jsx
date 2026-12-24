import { useId, useState } from 'react';
import { Button } from 'react-bootstrap';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import { MOTIVOS } from './motivos.js';

/** Opções sobre a publicação de outra pessoa, fechadas até alguém precisar. */
export default function DenunciarOuBloquear({ autor, ocupada, onDenunciar, onBloquear }) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState(null);
  const id = useId();

  return (
    <div>
      <button
        type="button"
        className="botao-texto"
        aria-expanded={aberto}
        aria-controls={id}
        aria-label={`Denunciar ou bloquear ${autor}`}
        onClick={() => setAberto(!aberto)}
        data-testid="abrir-opcoes"
      >
        Denunciar ou bloquear
      </button>
      <div id={id} hidden={!aberto} className="opcoes">
        <fieldset>
          <legend>Por que você quer denunciar?</legend>
          {Object.entries(MOTIVOS).map(([valor, rotulo]) => (
            <label key={valor} className="opcao">
              <input
                type="radio"
                name={`motivo-${id}`}
                value={valor}
                checked={motivo === valor}
                onChange={() => setMotivo(valor)}
              />
              {rotulo}
            </label>
          ))}
        </fieldset>
        <p className="nota">A pessoa não fica sabendo quem denunciou nem quem bloqueou.</p>
        <div className="acoes">
          <Button
            type="button"
            variant="outline-primary"
            disabled={ocupada || motivo === null}
            onClick={() => onDenunciar(motivo)}
            data-testid="denunciar"
          >
            Enviar denúncia
          </Button>
          <BotaoComConfirmacao
            pergunta={`Bloquear ${autor}? Vocês deixam de se ver.`}
            confirmar="Sim, bloquear"
            onConfirmar={onBloquear}
            disabled={ocupada}
            testId="bloquear"
          >
            Bloquear a pessoa
          </BotaoComConfirmacao>
        </div>
      </div>
    </div>
  );
}
