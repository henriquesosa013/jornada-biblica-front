import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import { carregarMenu } from '../avisos/avisosApi.js';

const NADA = { novos: 0, admin: false, pendencias: 0 };

/**
 * O que muda no menu: avisos novos e, para quem administra, o Painel e o que espera nele.
 * Confere a cada troca de tela, sem ficar perguntando à API o tempo todo. Na tela de Avisos não há
 * número: a pessoa já está lendo.
 */
export function useMenu(signedIn) {
  const { apiClient } = useServices();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(NADA);
  const lendo = pathname === '/avisos';
  // Zera de verdade, para o número antigo não reaparecer ao sair de Avisos ou da conta.
  if (!signedIn && menu !== NADA) setMenu(NADA);
  if (lendo && menu.novos !== 0) setMenu({ ...menu, novos: 0 });

  useEffect(() => {
    if (!signedIn) return undefined;
    let cancelado = false;
    carregarMenu(apiClient).then(
      (result) => {
        if (cancelado) return;
        // Sem resposta some só o número, que é um lembrete; o Painel não pisca por uma falha.
        if (result.ok) setMenu({ ...result.data, novos: lendo ? 0 : result.data.novos });
        else setMenu((atual) => (atual === NADA ? NADA : { ...atual, novos: 0, pendencias: 0 }));
      },
      () => {},
    );
    return () => {
      cancelado = true;
    };
  }, [apiClient, pathname, signedIn, lendo]);

  return menu;
}
