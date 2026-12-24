import { Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { useServices, useSession } from '../shared/services.jsx';
import { menuItemsFor } from './areas.js';

// Barra de navegação. Sem sessão: Bíblia, Entrar, Criar conta. Com sessão: Bíblia, Quiz, Ranking,
// Perfil, Sair.
// Sempre visível, também no celular: sem botão de abrir menu.
// O item da página atual recebe aria-current="page" (do NavLink) e sublinhado no tema.
export default function NavBar() {
  const { sessionStore } = useServices();
  const session = useSession();
  const signedIn = session.status === 'signed-in';

  return (
    <Navbar expand aria-label="Menu principal">
      <Container>
        <Navbar.Brand as={Link} to="/" data-testid="menu-marca">
          Jornada Bíblica
        </Navbar.Brand>
        <Nav>
          {menuItemsFor(signedIn).map((area) => (
            <Nav.Link key={area.id} as={NavLink} to={area.path} data-testid={`menu-${area.id}`}>
              {area.label}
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
