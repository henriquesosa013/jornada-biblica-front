import { Button } from 'react-bootstrap';
import AvisoNaTela from './AvisoNaTela.jsx';
import Esboco from './Esboco.jsx';

export const SLOW_TEXT = 'A conexão está demorando. Aguarde um instante.';
export const ERROR_TEXT = 'Não foi possível falar com o servidor.';

const ESPERANDO = ['pendente', 'loading', 'slow'];

/**
 * Mostra o estado de uma chamada à API: carregando, demora, erro (com "Tentar de novo"),
 * vazio ou pronto. Só mostra o que recebe: os tempos são do ApiClient (NFR1).
 * A espera é dita em palavras, sem girador: nada na tela se mexe sozinho.
 * A região é anunciada sem mover o foco (`aria-live`).
 *
 * @param {object} props
 * @param {'pendente' | 'loading' | 'slow' | 'error' | 'empty' | 'ready'} props.state
 * @param {() => void} [props.onRetry] repete a mesma chamada
 * @param {string} [props.emptyText]
 * @param {'texto' | 'lista' | 'grade'} [props.esboco] formato mostrado enquanto o conteúdo não chega
 * @param {import('react').ReactNode} [props.children] mostrado só quando `state` é `ready`
 */
export default function EstadoDaChamada({ state, onRetry, emptyText, esboco, children }) {
  let status = null;
  if (state === 'loading') {
    status = (
      // Com o esboço na tela, a frase é só para o leitor de tela.
      <p
        className={esboco ? 'visually-hidden' : 'surge text-body-secondary mb-0'}
        data-testid="estado-carregando"
      >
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
      {esboco && ESPERANDO.includes(state) ? <Esboco tipo={esboco} /> : null}
      {state === 'ready' && esboco ? <div className="chega">{children}</div> : null}
      {state === 'ready' && !esboco ? children : null}
    </>
  );
}
