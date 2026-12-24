import { useEffect, useRef } from 'react';

/**
 * Mantém à vista o item escolhido de uma coluna que rola por dentro. Só mexe na rolagem da coluna,
 * nunca na da página, e só quando o item está fora da parte visível.
 * @returns {import('react').RefObject<HTMLElement>} ref da coluna
 */
export default function useMostrarAtual(pronta, atual) {
  const colunaRef = useRef(null);

  useEffect(() => {
    const coluna = colunaRef.current;
    const item = coluna?.querySelector('[aria-current="true"]');
    if (!pronta || !item) return;
    const topo =
      item.getBoundingClientRect().top - coluna.getBoundingClientRect().top + coluna.scrollTop;
    const visivel =
      topo >= coluna.scrollTop &&
      topo + item.offsetHeight <= coluna.scrollTop + coluna.clientHeight;
    if (!visivel) coluna.scrollTop = topo - coluna.clientHeight / 2;
  }, [pronta, atual]);

  return colunaRef;
}
