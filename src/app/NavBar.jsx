import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useServices, useSession } from '../shared/services.jsx';
import { menuItemsFor } from './areas.js';
import Marca from './Marca.jsx';
import { useMenu } from './useMenu.js';

// Número ao lado do item. O leitor de tela ouve a frase, e não só o número.
function Contagem({ total = 0, um, varios, testId }) {
  if (total === 0) return null;
  return (
    <>
      {' '}
      <span className="contagem" aria-hidden="true" data-testid={testId}>
        {total > 99 ? '99+' : total}
      </span>
      <span className="visually-hidden">{total === 1 ? `(1 ${um})` : `(${total} ${varios})`}</span>
    </>
  );
}

// Barra de navegação. Sem sessão: Bíblia, Entrar, Criar conta. Com sessão: Bíblia, Quiz, Comunidade,
// Dúvidas, Avisos (com a quantidade de novos), Perfil, Sair;
// e Painel, para quem administra.
// Sempre visível, também no celular: sem botão de abrir menu.
// O item da página atual recebe aria-current="page" (do NavLink) e sublinhado no tema.
export default function NavBar() {
  const { sessionStore } = useServices();
  const session = useSession();
  const signedIn = session.status === 'signed-in';
  const { pathname } = useLocation();
  const { novos, admin, pendencias } = useMenu(signedIn);
  const contagens = {
    avisos: { total: novos, um: 'novo', varios: 'novos', testId: 'avisos-novos' },
    painel: { total: pendencias, um: 'pendência', varios: 'pendências', testId: 'pendencias' },
  };

  // Um item que representa várias telas também fica marcado nas outras telas do grupo.
  const noGrupo = (area) =>
    area.group?.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  return (
    <Navbar expand aria-label="Menu principal">
      <Container>
        <Navbar.Brand as={Link} to="/" data-testid="menu-marca">
          <Marca />
          Jornada Bíblica
        </Navbar.Brand>
        <Nav>
          {menuItemsFor(signedIn, admin).map((area) => (
            <Nav.Link
              key={area.id}
              as={area.group ? Link : NavLink}
              to={area.path}
              {...(area.group && { 'aria-current': noGrupo(area) ? 'page' : undefined })}
              data-testid={`menu-${area.id}`}
            >
              {area.label}
              <Contagem {...contagens[area.id]} />
            </Nav.Link>
          ))}
          {signedIn ? (
            // "Sair" muda a sessão; quem leva a pessoa à página inicial é o AppShell.
            <button
              type="button"
              className="nav-link nav-button"
              onClick={() => sessionStore.end('logout')}
              data-testid="menu-sair"
            >
              Sair
            </button>
          ) : null}
        </Nav>
      </Container>
    </Navbar>
  );
}
