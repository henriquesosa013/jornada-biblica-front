import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { lerLocalizacaoBiblia, restanteDoCaminho } from '../bible/localizacao.js';
import { areaDe } from './areas.js';

const SITE = 'Jornada Bíblica';

/** O nome da tela no título da aba. Na leitura, o livro e o capítulo: "Salmos 23". */
export function tituloDe(pathname) {
  const area = areaDe(pathname);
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
