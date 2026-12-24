// SessionStore: dono da sessão (token) e do motivo do seu fim.
// NFR5.2: da sessão, a única coisa gravada no navegador é o token, na chave abaixo. (O último
// capítulo lido, que não identifica ninguém, fica em bible/leituraGuardada.js.)
export const TOKEN_KEY = 'jb.token';

/**
 * @param {{ storage?: () => Storage }} [options] `storage` devolve o armazenamento a usar
 *   (padrão: localStorage); existe para os testes simularem um armazenamento que recusa gravar.
 */
export function createSessionStore({ storage = () => window.localStorage } = {}) {
  // Fonte de verdade durante a página: o token fica em memória e é espelhado no armazenamento
  // local. Se o navegador recusar gravar, a sessão vale só até recarregar (logical-components).
  let token = null;
  let state = { status: 'signed-out', reason: null, generation: 0 };
  let warned = false;
  const listeners = new Set();

  function warnOnce(error) {
    if (warned) return;
    warned = true;
    console.warn(
      'Armazenamento local indisponível: a sessão vai durar só até recarregar a página.',
      error,
    );
  }

  function readStored() {
    try {
      const stored = storage().getItem(TOKEN_KEY);
      return typeof stored === 'string' && stored !== '' ? stored : null;
    } catch (error) {
      warnOnce(error);
      return null;
    }
  }

  function writeStored(value) {
    try {
      storage().setItem(TOKEN_KEY, value);
    } catch (error) {
      warnOnce(error);
    }
  }

  function removeStored() {
    try {
      storage().removeItem(TOKEN_KEY);
    } catch (error) {
      warnOnce(error);
    }
  }

  function publish(next) {
    state = next;
    for (const listener of [...listeners]) {
      try {
        listener(state);
      } catch (error) {
        // Um ouvinte com defeito não pode impedir os outros de saber do fim da sessão.
        console.error('Erro em um ouvinte do SessionStore.', error);
      }
    }
  }

  // Ao carregar o site, token guardado significa `signed-in`; a validade só é conhecida quando
  // a API recusa o token.
  token = readStored();
  if (token !== null) {
    state = { status: 'signed-in', reason: null, generation: 0 };
  }

  return {
    /** Grava o token e passa para `signed-in`. A geração sobe a cada `start`. */
    start(newToken) {
      if (typeof newToken !== 'string' || newToken === '') {
        throw new Error('SessionStore.start exige um token não vazio.');
      }
      token = newToken;
      writeStored(newToken);
      publish({ status: 'signed-in', reason: null, generation: state.generation + 1 });
    },

    /**
     * Apaga o token e passa para `signed-out` com o motivo. Com `generation`, só encerra se ela
     * for a atual (comparar e limpar, NFR5.4): uma recusa de uma sessão antiga não derruba a nova.
     * @param {'logout' | 'rejected-token'} reason
     * @param {number} [generation]
     * @returns {boolean} se a sessão foi encerrada de fato
     */
    end(reason, generation) {
      if (state.status !== 'signed-in') return false;
      if (generation !== undefined && generation !== state.generation) return false;
      token = null;
      removeStored();
      publish({ status: 'signed-out', reason, generation: state.generation + 1 });
      return true;
    },

    /** Estado atual: `{status, reason, generation}`. O objeto só muda quando o estado muda. */
    current() {
      return state;
    },

    /** Token da sessão, ou `null`. Só o ApiClient o usa, para o cabeçalho de autorização. */
    token() {
      return token;
    },

    /** Avisa a cada mudança; devolve a função que cancela o aviso. */
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
