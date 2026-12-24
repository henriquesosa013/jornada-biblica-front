// Registro de áreas: o encaixe previsto no contrato 4. Cada área registra sua rota, o rótulo do
// menu e se exige login; as partes u2-biblia, u3-quiz e u4-extras trocam o `component` (ou
// acrescentam entradas) sem mexer no AppShell nem no menu.
//
//   requiresLogin: tela protegida; o item de menu só aparece com sessão
//   guestOnly:     tela só para quem não entrou; o item de menu só aparece sem sessão
//   (nenhum dos dois: aberta a todos)
//   routePath:     (opcional) rota da área quando ela aceita subcaminhos, por exemplo
//                  `/biblia/*`. O AppShell usa `routePath ?? path` como rota; o menu continua
//                  usando `path` como destino do link.
import CriarConta from '../account/CriarConta.jsx';
import Entrar from '../account/Entrar.jsx';
import Perfil from '../account/Perfil.jsx';
import BibleArea from '../bible/BibleArea.jsx';
import QuizArea from '../quiz/QuizArea.jsx';
import Ranking from '../ranking/Ranking.jsx';

export const areas = [
  {
    id: 'biblia',
    label: 'Bíblia',
    path: '/biblia',
    routePath: '/biblia/*',
    requiresLogin: false,
    guestOnly: false,
    component: BibleArea,
  },
  {
    id: 'quiz',
    label: 'Quiz',
    path: '/quiz',
    requiresLogin: true,
    guestOnly: false,
    component: QuizArea,
  },
  {
    id: 'ranking',
    label: 'Ranking',
    path: '/ranking',
    requiresLogin: true,
    guestOnly: false,
    component: Ranking,
  },
  {
    id: 'perfil',
    label: 'Perfil',
    path: '/perfil',
    requiresLogin: true,
    guestOnly: false,
    component: Perfil,
  },
  {
    id: 'entrar',
    label: 'Entrar',
    path: '/entrar',
    requiresLogin: false,
    guestOnly: true,
    component: Entrar,
  },
  {
    id: 'criar-conta',
    label: 'Criar conta',
    path: '/criar-conta',
    requiresLogin: false,
    guestOnly: true,
    component: CriarConta,
  },
];

/** Itens do menu visíveis para quem tem (ou não) sessão, na ordem do registro. */
export function menuItemsFor(signedIn, registry = areas) {
  return registry.filter((area) => {
    if (area.requiresLogin) return signedIn;
    if (area.guestOnly) return !signedIn;
    return true;
  });
}
