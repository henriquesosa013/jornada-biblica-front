import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../app/AppShell.jsx';
import { createReturnTo } from '../app/returnTo.js';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { ServicesProvider } from '../shared/services.jsx';
import { API } from './server.js';

// Mostra a rota atual e oferece o botão "voltar" do navegador, para os testes de navegação.
function RouteProbe() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <div>
      <span data-testid="rota-atual">{`${location.pathname}${location.search}`}</span>
      <button type="button" onClick={() => navigate(-1)} data-testid="voltar">
        voltar
      </button>
    </div>
  );
}

/**
 * Monta o site inteiro (AppShell + serviços novos + API simulada pelo MSW).
 * @param {{ route?: string, entries?: string[], signedIn?: boolean }} [options]
 */
export function renderApp({ route = '/', entries, signedIn = false } = {}) {
  const sessionStore = createSessionStore();
  if (signedIn) sessionStore.start('token-da-pessoa');
  const apiClient = createApiClient({ baseUrl: API, sessionStore });
  const returnTo = createReturnTo();
  const services = { sessionStore, apiClient, returnTo };
  const initialEntries = entries ?? [route];
  const user = userEvent.setup();

  const utils = render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
        <AppShell />
        <RouteProbe />
      </MemoryRouter>
    </ServicesProvider>,
  );

  return { user, ...services, ...utils };
}
