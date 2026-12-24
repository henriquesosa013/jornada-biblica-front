import { Button } from 'react-bootstrap';
import AvisoNaTela from './AvisoNaTela.jsx';

export const SLOW_TEXT = 'A conexão está demorando. Aguarde um instante.';
export const ERROR_TEXT = 'Não foi possível falar com o servidor.';

/**
 * Mostra o estado de uma chamada à API: carregando, demora, erro (com "Tentar de novo"),
 * vazio ou pronto. Só mostra o que recebe: os tempos são do ApiClient (NFR1).
 * A espera é dita em palavras, sem girador: nada na tela se mexe sozinho.
 * A região é anunciada sem mover o foco (`aria-live`).
 *
 * @param {object} props
 * @param {'loading' | 'slow' | 'error' | 'empty' | 'ready'} props.state
 * @param {() => void} [props.onRetry] repete a mesma chamada
 * @param {string} [props.emptyText]
 * @param {import('react').ReactNode} [props.children] mostrado só quando `state` é `ready`
 */
export default function EstadoDaChamada({ state, onRetry, emptyText, children }) {
  let status = null;
  if (state === 'loading') {
    status = (
      <p className="surge text-body-secondary mb-0" data-testid="estado-carregando">
        Carregando…
      </p>
    );
  } else if (state === 'slow') {
    status = (
      <p className="surge text-body-secondary mb-0" data-testid="estado-demora">
        {SLOW_TEXT}
      </p>
    );
  } else if (state === 'error') {
    status = (
      <div data-testid="estado-erro">
        <AvisoNaTela variant="error" className="mb-2">
          {ERROR_TEXT}
        </AvisoNaTela>
        {onRetry ? (
          <Button variant="primary" type="button" onClick={onRetry} data-testid="tentar-de-novo">
            Tentar de novo
          </Button>
        ) : null}
      </div>
    );
  } else if (state === 'empty') {
    status = (
      <p className="text-body-secondary mb-0" data-testid="estado-vazio">
        {emptyText ?? 'Nada por aqui ainda.'}
      </p>
    );
  }

  return (
    <>
      <div aria-live="polite" data-testid="estado-da-chamada">
        {status}
      </div>
      {state === 'ready' ? children : null}
    </>
  );
}
