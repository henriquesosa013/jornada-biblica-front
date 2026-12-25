// Registro de áreas: o encaixe previsto no contrato 4. Cada área registra sua rota, o rótulo do
// menu e se exige login; as partes u2-biblia, u3-quiz e u4-extras trocam o `component` (ou
// acrescentam entradas) sem mexer no AppShell nem no menu.
//
//   requiresLogin: tela protegida; o item de menu só aparece com sessão
//   lateral:       no computador, a tela ganha companhia ao lado (ComLateral)
//   guestOnly:     tela só para quem não entrou; o item de menu só aparece sem sessão
//   (nenhum dos dois: aberta a todos)
//   routePath:     (opcional) rota da área quando ela aceita subcaminhos, por exemplo
//                  `/biblia/*`. O AppShell usa `routePath ?? path` como rota; o menu continua
//                  usando `path` como destino do link.
//   inMenu: false: a área tem endereço, mas não aparece no menu
//   adminOnly:     o item só aparece no menu de quem administra (a API é quem confere)
//   group:         (opcional) endereços que também acendem este item do menu
import { matchPath } from 'react-router-dom';
import CriarConta from '../account/CriarConta.jsx';
import Entrar from '../account/Entrar.jsx';
import Perfil from '../account/Perfil.jsx';
import Amigos from '../amigos/Amigos.jsx';
import Avisos from '../avisos/Avisos.jsx';
import Batalha from '../batalhas/Batalha.jsx';
import Batalhas from '../batalhas/Batalhas.jsx';
import BibleArea from '../bible/BibleArea.jsx';
import MeusVersiculos from '../bible/MeusVersiculos.jsx';
import Duvidas from '../duvidas/Duvidas.jsx';
import Feed from '../feed/Feed.jsx';
import Painel from '../painel/Painel.jsx';
import Privacidade from '../privacidade/Privacidade.jsx';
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
    id: 'versiculos',
    lateral: true,
    label: 'Meus versículos',
    path: '/meus-versiculos',
    inMenu: false,
    requiresLogin: false,
    guestOnly: false,
    component: MeusVersiculos,
  },
  {
    id: 'quiz',
    lateral: true,
    label: 'Quiz',
    path: '/quiz',
    requiresLogin: true,
    guestOnly: false,
    component: QuizArea,
  },
  // Comunidade: um item do menu para quatro telas, ligadas entre si por AbasDaComunidade.
  {
    id: 'feed',
    lateral: true,
    label: 'Comunidade',
    path: '/feed',
    group: ['/feed', '/amigos', '/batalhas', '/ranking'],
    requiresLogin: true,
    guestOnly: false,
    component: Feed,
  },
  {
    id: 'amigos',
    lateral: true,
    label: 'Amigos',
    path: '/amigos',
    inMenu: false,
    requiresLogin: true,
    guestOnly: false,
    component: Amigos,
  },
  {
    id: 'batalhas',
    lateral: true,
    label: 'Batalhas',
    path: '/batalhas',
    inMenu: false,
    requiresLogin: true,
    guestOnly: false,
    component: Batalhas,
  },
  {
    id: 'batalha',
    lateral: true,
    label: 'Batalha',
    path: '/batalhas/:id',
    inMenu: false,
    requiresLogin: true,
    guestOnly: false,
    component: Batalha,
  },
  {
    id: 'ranking',
    lateral: true,
    label: 'Ranking',
    path: '/ranking',
    inMenu: false,
    requiresLogin: true,
    guestOnly: false,
    component: Ranking,
  },
  {
    id: 'duvidas',
    lateral: true,
    label: 'Dúvidas',
    path: '/duvidas',
    requiresLogin: true,
    guestOnly: false,
    component: Duvidas,
  },
  {
    id: 'avisos',
    lateral: true,
    label: 'Avisos',
    path: '/avisos',
    requiresLogin: true,
    guestOnly: false,
    component: Avisos,
  },
  {
    id: 'painel',
    label: 'Painel',
    path: '/painel',
    routePath: '/painel/*',
    adminOnly: true,
    requiresLogin: true,
    guestOnly: false,
    component: Painel,
  },
  {
    id: 'perfil',
    lateral: true,
    label: 'Perfil',
    path: '/perfil',
    requiresLogin: true,
    guestOnly: false,
    component: Perfil,
  },
  {
    id: 'entrar',
    lateral: true,
    label: 'Entrar',
    path: '/entrar',
    requiresLogin: false,
    guestOnly: true,
    component: Entrar,
  },
  {
    id: 'criar-conta',
    lateral: true,
    label: 'Criar conta',
    path: '/criar-conta',
    requiresLogin: false,
    guestOnly: true,
    component: CriarConta,
  },
  {
    id: 'privacidade',
    lateral: true,
    label: 'Privacidade',
    path: '/privacidade',
    inMenu: false,
    requiresLogin: false,
    guestOnly: false,
    component: Privacidade,
  },
];

/** A área de um endereço, ou `undefined` (a página inicial e o que não existe). */
export function areaDe(pathname) {
  return areas.find(({ path, routePath }) => matchPath(routePath ?? path, pathname));
}

/** Itens do menu visíveis para quem tem (ou não) sessão, na ordem do registro. */
export function menuItemsFor(signedIn, admin = false, registry = areas) {
  return registry.filter((area) => {
    if (area.inMenu === false || (area.adminOnly && !admin)) return false;
    if (area.requiresLogin) return signedIn;
    if (area.guestOnly) return !signedIn;
    return true;
  });
}
