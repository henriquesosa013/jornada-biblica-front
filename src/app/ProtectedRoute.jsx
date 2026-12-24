import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useServices, useSession } from '../shared/services.jsx';

// Guarda de tela protegida (F5). Vale em toda navegação, inclusive no botão "voltar":
// cada vez que a tela é aberta sem sessão, guarda a rota em `returnTo` e leva a Entrar,
// sem o aviso de acesso expirado.
function RedirectToLogin({ from }) {
  const { returnTo } = useServices();
  const navigate = useNavigate();

  useEffect(() => {
    returnTo.set(from);
    navigate('/entrar', { replace: true });
  }, [returnTo, navigate, from]);

  return null;
}

export default function ProtectedRoute({ children }) {
  const session = useSession();
  const location = useLocation();
  // Se a tela já estava aberta com sessão e ela terminou (Sair, ou token recusado), quem leva a
  // pessoa para o lugar certo é o AppShell (máquina de estados da sessão): aqui só se esconde a
  // tela, para não competir com ele.
  const [openedSignedIn] = useState(session.status === 'signed-in');

  if (session.status === 'signed-in') return children;
  if (openedSignedIn) return null;
  return <RedirectToLogin from={`${location.pathname}${location.search}${location.hash}`} />;
}

// Tela só para quem ainda não entrou (T2 e T3): quem já tem sessão vai para a página inicial.
// A decisão vale na abertura da tela, para não atrapalhar o próprio login, que muda a sessão
// e depois leva a pessoa a `returnTo`.
export function GuestOnly({ children }) {
  const session = useSession();
  const [openedSignedIn] = useState(session.status === 'signed-in');
  return openedSignedIn ? <Navigate to="/" replace /> : children;
}
