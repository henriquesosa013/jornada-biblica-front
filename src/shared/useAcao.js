import { useRef, useState } from 'react';

/**
 * Uma ação por vez (adicionar, apagar, publicar...). O segundo clique é ignorado enquanto a
 * primeira não termina. `falha` guarda o tipo do erro até a próxima ação.
 */
export function useAcao() {
  const [ocupada, setOcupada] = useState(null);
  const [falha, setFalha] = useState(null);
  const travaRef = useRef(false);

  async function executar(nome, fazer) {
    if (travaRef.current) return { ok: false, kind: 'busy' };
    travaRef.current = true;
    setOcupada(nome);
    setFalha(null);
    let result;
    try {
      result = await fazer();
    } catch (error) {
      console.error('Erro inesperado em uma ação.', error);
      result = { ok: false, kind: 'unexpected' };
    } finally {
      travaRef.current = false;
      setOcupada(null);
    }
    if (!result.ok && result.kind !== 'session-expired') setFalha(result.kind);
    return result;
  }

  return { ocupada, falha, executar };
}
