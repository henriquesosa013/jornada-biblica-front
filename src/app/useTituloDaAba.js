import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import { lerLocalizacaoBiblia, restanteDoCaminho } from '../bible/localizacao.js';
import { areas } from './areas.js';

const SITE = 'Jornada Bíblica';

/** O nome da tela no título da aba. Na leitura, o livro e o capítulo: "Salmos 23". */
export function tituloDe(pathname) {
  const area = areas.find(({ path, routePath }) => matchPath(routePath ?? path, pathname));
  if (!area) return SITE;
  let nome = area.id === 'feed' ? 'Feed' : area.label;
  if (area.id === 'biblia') {
    const { livro, capitulo } = lerLocalizacaoBiblia(restanteDoCaminho(pathname));
    nome = [livro, capitulo].filter((parte) => parte !== null).join(' ') || nome;
  }
  return `${nome} | ${SITE}`;
}

export function useTituloDaAba() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = tituloDe(pathname);
  }, [pathname]);
}
