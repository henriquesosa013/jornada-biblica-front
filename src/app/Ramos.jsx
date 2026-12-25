import { useLocation } from 'react-router-dom';
import { areaDe } from './areas.js';

// Folhas aos pares ao longo do ramo: [x, y, lado, tamanho].
const FOLHAS = Array.from({ length: 9 }, (_, i) => {
  const y = 470 - i * 48;
  return { x: 80 + 14 * Math.sin(i / 1.6), y, tamanho: 1 - i * 0.055 };
});

function Ramo() {
  return (
    <svg viewBox="0 0 160 540" focusable="false">
      <path
        className="ramo-galho"
        d={`M78 540${FOLHAS.map(({ x, y }) => `L${x.toFixed(1)} ${y}`).join('')}L84 44`}
      />
      {FOLHAS.map(({ x, y, tamanho }, i) => (
        <g key={y} transform={`translate(${x.toFixed(1)} ${y}) scale(${tamanho.toFixed(2)})`}>
          <path className="ramo-folha" d="M0 0C-14 -30 -40 -44 -66 -46C-60 -20 -34 0 0 0Z" />
          <path className="ramo-folha-clara" d="M0 -18C12 -48 38 -64 66 -66C62 -38 34 -18 0 -18Z" />
          {i % 3 === 1 ? (
            <ellipse className="ramo-azeitona" cx="-17" cy="13" rx="8" ry="11" />
          ) : null}
        </g>
      ))}
      <path className="ramo-folha" d="M84 48C70 34 70 14 86 0C98 16 98 34 84 48Z" />
    </svg>
  );
}

/**
 * Um ramo de oliveira de cada lado, plantado nas colinas do rodapé, nas telas grandes. É só desenho,
 * e parado. Na Bíblia não aparece, para nada disputar a atenção com a leitura.
 */
export default function Ramos() {
  const { pathname } = useLocation();
  if (areaDe(pathname)?.id === 'biblia') return null;
  return (
    <>
      <div className="ramo" aria-hidden="true" data-testid="ramo">
        <Ramo />
      </div>
      <div className="ramo ramo-direita" aria-hidden="true" data-testid="ramo">
        <Ramo />
      </div>
    </>
  );
}
