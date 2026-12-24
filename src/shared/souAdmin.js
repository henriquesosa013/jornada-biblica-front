import { useEffect, useState } from 'react';
import { useServices } from './services.jsx';

/** GET /users/me: só se a pessoa administra. */
export async function carregarSouAdmin(apiClient, { onState } = {}) {
  const result = await apiClient.request({ path: '/users/me', auth: true, onState });
  return result.ok ? { ok: true, data: result.data?.isadm === true } : result;
}

/**
 * Se a pessoa é administradora. Só decide o que a tela oferece: quem confere a permissão de
 * verdade é a API. Na dúvida (carregando ou erro), não é.
 */
export function useSouAdmin() {
  const { apiClient } = useServices();
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    let cancelado = false;
    carregarSouAdmin(apiClient).then(
      (result) => {
        if (!cancelado) setAdmin(result.ok && result.data);
      },
      () => {},
    );
    return () => {
      cancelado = true;
    };
  }, [apiClient]);

  return admin;
}
