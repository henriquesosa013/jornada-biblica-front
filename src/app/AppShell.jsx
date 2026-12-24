import { useEffect, useRef } from 'react';
import { Container } from 'react-bootstrap';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import ErrorBoundary from '../shared/ui/ErrorBoundary.jsx';
import { useServices } from '../shared/services.jsx';
import ComLateral from './ComLateral.jsx';
import Home from './Home.jsx';
import NavBar from './NavBar.jsx';
import ProtectedRoute, { GuestOnly } from './ProtectedRoute.jsx';
import Ramos from './Ramos.jsx';
import Rodape from './Rodape.jsx';
import { areaDe, areas } from './areas.js';
import { useTituloDaAba } from './useTituloDaAba.js';

// Máquina de estados da sessão (functional-spec):
//  - token recusado (`rejected-token`) em tela que pede conta: guarda a rota atual em `returnTo`
//    (uma só vez, porque o SessionStore só encerra uma vez) e leva a Entrar com o aviso de acesso
//    expirado. Em tela aberta a todos (início, Bíblia), a pessoa fica onde está, como visitante;
//  - "Sair" (`logout`): leva à página inicial, sem aviso e com `replace`, para que "voltar" não
//    reabra a tela protegida (a guarda de ProtectedRoute vale em toda navegação).
function useSessionTransitions() {
  const { sessionStore, returnTo } = useServices();
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(
    () =>
      sessionStore.subscribe((state) => {
        if (state.status !== 'signed-out') return;
        if (state.reason === 'rejected-token') {
          const { pathname, search, hash } = locationRef.current;
          if (!areaDe(pathname)?.requiresLogin) return;
          returnTo.set(`${pathname}${search}${hash}`);
          navigate('/entrar', { replace: true, state: { notice: 'expired' } });
        } else {
          navigate('/', { replace: true });
        }
      }),
    [sessionStore, returnTo, navigate],
  );
}

function wrap(area) {
  const Screen = area.component;
  let element = <Screen />;
  if (area.lateral) element = <ComLateral area={area.id}>{element}</ComLateral>;
  if (area.requiresLogin) element = <ProtectedRoute>{element}</ProtectedRoute>;
  if (area.guestOnly) element = <GuestOnly>{element}</GuestOnly>;
  // Uma proteção por área, com `key` própria: um erro em uma área não leva as outras junto e o
  // menu continua funcionando.
  return <ErrorBoundary key={area.id}>{element}</ErrorBoundary>;
}

export default function AppShell() {
  useSessionTransitions();
  useTituloDaAba();

  function skipToContent(event) {
    event.preventDefault();
    document.getElementById('conteudo')?.focus();
  }

  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={skipToContent}
        data-testid="pular-conteudo"
      >
        Pular para o conteúdo
      </a>
      <NavBar />
      <Container as="main" id="conteudo" tabIndex={-1} className="pagina">
        <Routes>
          <Route
            path="/"
            element={
              <ErrorBoundary key="inicio">
                <Home />
              </ErrorBoundary>
            }
          />
          {areas.map((area) => (
            <Route key={area.id} path={area.routePath ?? area.path} element={wrap(area)} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Ramos />
      </Container>
      <Rodape />
    </>
  );
}
