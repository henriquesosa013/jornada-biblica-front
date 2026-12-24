import { useEffect, useState } from 'react';
import { carregarProgresso } from './progressoApi.js';

// Mesmo desenho do Perfil: o resultado guardado leva a tentativa a que pertence, e a resposta de
// uma chamada substituída é ignorada.
export default function useProgresso(apiClient) {
  const [tentativa, setTentativa] = useState(0);
  const [guardado, setGuardado] = useState(null);

  useEffect(() => {
    let cancelado = false;
    const guardar = (resto) => {
      if (!cancelado) setGuardado({ tentativa, ...resto });
    };

    carregarProgresso(apiClient, { onState: (estado) => guardar({ estado }) }).then(
      (result) => {
        if (result.ok) guardar({ estado: 'ready', dados: result.data });
        // `session-expired`: a base já está levando a Entrar; aqui nada muda.
        else if (result.kind !== 'session-expired') guardar({ estado: 'error' });
      },
      () => guardar({ estado: 'error' }),
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient, tentativa]);

  const atual = guardado?.tentativa === tentativa ? guardado : null;
  return {
    estado: atual?.estado ?? 'pendente',
    dados: atual?.dados,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
  };
}
