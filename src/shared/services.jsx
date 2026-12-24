import { createContext, useContext, useSyncExternalStore } from 'react';
import { createReturnTo } from '../app/returnTo.js';
import { createApiClient } from './apiClient.js';
import { config } from './config.js';
import { createSessionStore } from './sessionStore.js';

// Os serviços compartilhados (SessionStore, ApiClient e returnTo) chegam às telas por contexto:
// no site, são os de verdade; nos testes, cada teste monta os seus.
const ServicesContext = createContext(null);

let defaults = null;

/** Serviços de verdade, criados uma única vez na primeira vez que são pedidos. */
export function getDefaultServices() {
  if (defaults === null) {
    const sessionStore = createSessionStore();
    defaults = {
      sessionStore,
      apiClient: createApiClient({ baseUrl: config.apiUrl, sessionStore }),
      returnTo: createReturnTo(),
    };
  }
  return defaults;
}

export function ServicesProvider({ services, children }) {
  return (
    <ServicesContext.Provider value={services ?? getDefaultServices()}>
      {children}
    </ServicesContext.Provider>
  );
}

export function useServices() {
  const services = useContext(ServicesContext);
  if (services === null) {
    throw new Error('useServices precisa estar dentro de ServicesProvider.');
  }
  return services;
}

/** Estado da sessão (`{status, reason, generation}`), atualizado a cada mudança. */
export function useSession() {
  const { sessionStore } = useServices();
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.current);
}
