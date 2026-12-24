/**
 * Guarda, só em memória, a rota que a pessoa tentava abrir antes de ser mandada a Entrar.
 * Cada fim de sessão ou visita bloqueada grava uma vez (o fim de sessão acontece uma única vez,
 * graças ao comparar-e-limpar do SessionStore) e o login consome o valor.
 */
export function createReturnTo() {
  let route = null;

  // Só rotas internas: começa com uma barra e não com duas (que apontariam para outro site).
  const isInternal = (value) =>
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//');

  return {
    /** @returns {boolean} se gravou (false se a rota não é interna) */
    set(value) {
      if (!isInternal(value)) return false;
      route = value;
      return true;
    },

    /** Devolve a rota guardada e a esquece; `null` se não havia. */
    consume() {
      const value = route;
      route = null;
      return value;
    },

    peek() {
      return route;
    },

    clear() {
      route = null;
    },
  };
}
