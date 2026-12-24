import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Carrega os dados de uma tela. `carregar({onState})` devolve o formato do ApiClient e precisa ser
 * estável (useCallback). A resposta de uma chamada substituída é ignorada.
 * `recarregar` busca de novo sem tirar da tela o que já aparece.
 */
export function useCarregar(carregar) {
  const [tentativa, setTentativa] = useState(0);
  const [guardado, setGuardado] = useState(null);
  const vezRef = useRef(0);

  const buscar = useCallback(
    async ({ silencioso }) => {
      vezRef.current += 1;
      const vez = vezRef.current;
      const guardar = (resto) => {
        if (vezRef.current === vez) setGuardado({ carregar, tentativa, ...resto });
      };
      let result;
      try {
        result = await carregar(
          silencioso ? {} : { onState: (estado) => guardar({ estado, dados: null }) },
        );
      } catch (error) {
        console.error('Erro inesperado ao carregar a tela.', error);
        result = { ok: false, kind: 'unexpected' };
      }
      if (result.ok) guardar({ estado: 'ready', dados: result.data });
      // `session-expired`: a base já está levando a Entrar; aqui nada muda.
      else if (!silencioso && result.kind !== 'session-expired') {
        guardar({ estado: 'error', dados: null });
      }
      return result.ok;
    },
    [carregar, tentativa],
  );

  useEffect(() => {
    buscar({ silencioso: false });
    return () => {
      vezRef.current += 1;
    };
  }, [buscar]);

  const atual =
    guardado?.carregar === carregar && guardado.tentativa === tentativa ? guardado : null;
  return {
    estado: atual?.estado ?? 'pendente',
    dados: atual?.dados ?? null,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
    recarregar: () => buscar({ silencioso: true }),
  };
}
