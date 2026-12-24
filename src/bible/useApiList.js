import { useEffect, useEffectEvent, useState } from 'react';

const NO_DATA = Object.freeze([]);

/**
 * Gancho de leitura de uma lista da API, usado pelas três colunas da Bíblia (NFR1.1 a NFR1.4).
 *
 * O resultado é guardado junto com a chave (e a tentativa) a que pertence, e o estado é calculado
 * na renderização, não dentro do efeito: depois de trocar a chave, a renderização seguinte já
 * mostra `pendente` em vez dos dados da chave antiga. O efeito só atualiza o estado dentro dos
 * retornos assíncronos (`onState` e o resultado), nunca de forma síncrona, e a limpeza faz a
 * resposta e os avisos de uma chamada substituída serem ignorados (também em modo estrito, que
 * roda cada efeito duas vezes em desenvolvimento).
 *
 * @template T
 * @param {string | null} chave texto estável que identifica a escolha; `null` = sem escolha
 * @param {(options: {onState: (state: 'loading' | 'slow') => void}) => Promise<{ok: true, data: T[]} | {ok: false, kind: string}>} buscar
 * @returns {{
 *   estado: 'idle' | 'pendente' | 'loading' | 'slow' | 'ready' | 'empty' | 'error',
 *   dados: T[],
 *   tentarDeNovo: () => void,
 * }}
 */
export default function useApiList(chave, buscar) {
  const [guardado, setGuardado] = useState(null);
  const [tentativa, setTentativa] = useState(0);
  // `buscar` é uma função nova a cada renderização: o efeito depende só da chave e da tentativa.
  const executar = useEffectEvent((onState) => buscar({ onState }));

  useEffect(() => {
    if (chave === null) return undefined;
    let cancelado = false;
    const guardar = (resto) => {
      if (!cancelado) setGuardado({ chave, tentativa, ...resto });
    };

    executar((estado) => guardar({ status: estado, dados: NO_DATA })).then(
      (resultado) => {
        if (!resultado.ok) {
          guardar({ status: 'error', dados: NO_DATA });
        } else {
          guardar({
            status: resultado.data.length === 0 ? 'empty' : 'ready',
            dados: resultado.data,
          });
        }
      },
      // Contrato do adaptador: nunca lança. Se algo inesperado acontecer, a coluna mostra erro.
      () => guardar({ status: 'error', dados: NO_DATA }),
    );

    return () => {
      cancelado = true;
    };
  }, [chave, tentativa]);

  const atual = guardado !== null && guardado.chave === chave && guardado.tentativa === tentativa;
  let estado = 'pendente';
  if (chave === null) estado = 'idle';
  else if (atual) estado = guardado.status;

  return {
    estado,
    dados: atual && chave !== null ? guardado.dados : NO_DATA,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
  };
}
