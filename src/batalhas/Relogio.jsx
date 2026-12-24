import { useEffect, useRef, useState } from 'react';

const AVISO_S = 30;

const segundosAte = (fim) => Math.max(0, Math.ceil((fim - Date.now()) / 1000));

/**
 * Contagem regressiva em número, sem barra andando nem piscar. O leitor de tela não ouve cada
 * segundo: só um aviso quando faltam 30. `parado` congela o número enquanto a resposta viaja.
 */
export default function Relogio({ fim, parado, onFim }) {
  const [resta, setResta] = useState(() => segundosAte(fim));
  const onFimRef = useRef(onFim);

  useEffect(() => {
    onFimRef.current = onFim;
  });

  useEffect(() => {
    if (parado) return undefined;
    const relogio = setInterval(() => {
      const segundos = segundosAte(fim);
      setResta(segundos);
      if (segundos > 0) return;
      clearInterval(relogio);
      onFimRef.current();
    }, 250);
    return () => clearInterval(relogio);
  }, [fim, parado]);

  const acabando = resta <= AVISO_S;
  return (
    <>
      <p
        className={acabando ? 'relogio relogio-acabando' : 'relogio'}
        role="timer"
        data-testid="relogio"
      >
        Tempo: {Math.floor(resta / 60)}:{String(resta % 60).padStart(2, '0')}
      </p>
      <span className="visually-hidden" role="status">
        {acabando && resta > 0 ? `Faltam menos de ${AVISO_S} segundos.` : ''}
      </span>
    </>
  );
}
