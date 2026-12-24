import Abas from '../shared/ui/Abas.jsx';

const ABAS = [
  { path: '/feed', label: 'Feed' },
  { path: '/amigos', label: 'Amigos' },
  { path: '/batalhas', label: 'Batalhas' },
  { path: '/ranking', label: 'Ranking' },
];

/** As quatro telas da Comunidade, no alto de cada uma. */
export default function AbasDaComunidade() {
  return <Abas rotulo="Comunidade" abas={ABAS} />;
}
