import { NavLink } from 'react-router-dom';

/** Telas irmãs, em linha. São links comuns, cada um com o seu endereço. */
export default function Abas({ rotulo, abas }) {
  return (
    <nav className="abas" aria-label={rotulo}>
      {abas.map(({ path, label }) => (
        <NavLink key={path} to={path} end data-testid={`aba${path.replaceAll('/', '-')}`}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
