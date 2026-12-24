/**
 * Cena da abertura: o caminho, as colinas e quem caminha à noite, com lua, estrelas e lâmpada
 * ("Lâmpada para os meus pés", Salmos 119:105). É só desenho: fica escondida do leitor de tela. As colinas passam dos dois lados do desenho, para preencher telas largas. As cores vêm de cores.css e o movimento, de home.css.
 */
export default function Cena() {
  return (
    <svg
      className="cena"
      viewBox="0 0 1140 448"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      focusable="false"
      data-testid="inicio-cena"
    >
      <g className="cena-estrelas">
        {[
          [-330, 60, 2],
          [-240, 150, 1.6],
          [-130, 40, 2.4],
          [-60, 120, 1.6],
          [610, 70, 2],
          [690, 128, 1.6],
          [742, 52, 2.4],
          [806, 104, 1.6],
          [980, 176, 1.6],
          [1010, 58, 2],
          [1062, 132, 2.4],
          [1104, 74, 1.6],
          [1210, 110, 2],
          [1300, 46, 1.6],
          [1390, 140, 2.4],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g className="cena-astro">
        <circle className="cena-halo" cx="905" cy="142" r="98" />
        <circle className="cena-disco" cx="905" cy="142" r="60" />
      </g>
      <path
        className="cena-colina cena-longe"
        d="M-1600 340C-1250 270-900 380-600 360S-170 386 0 352C170 318 310 344 470 304S770 196 910 220s170 40 230 14S1500 150 1800 230S2400 250 2800 210V470H-1600Z"
      />
      <g className="cena-colina cena-meio">
        <path d="M-1600 380C-1250 330-900 410-600 380S-210 420 0 388C210 356 380 392 570 350S880 256 1140 318S1500 370 1800 330S2480 300 2800 350V470H-1600Z" />
        <g className="cena-arvore">
          <ellipse cx="1044" cy="270" rx="9" ry="34" />
          <ellipse cx="1068" cy="280" rx="8" ry="28" />
          <ellipse cx="640" cy="318" rx="7" ry="24" />
        </g>
      </g>
      <g className="cena-colina cena-perto">
        <path d="M-1600 410C-1250 380-900 440-600 420S-240 450 0 424C240 398 470 430 700 392S1010 350 1140 384S1500 440 1850 396S2500 360 2800 400V470H-1600Z" />
        <path
          className="cena-caminho"
          d="M590 470C700 440 862 436 858 404C854 378 742 366 756 340C768 318 868 312 886 283L893 283C888 320 806 328 800 344C796 362 936 372 936 404C936 440 800 446 770 470Z"
        />
        <g className="cena-arvore cena-arvore-perto">
          <ellipse cx="1010" cy="336" rx="12" ry="44" />
          <ellipse cx="1040" cy="350" rx="10" ry="34" />
          <ellipse cx="1330" cy="376" rx="13" ry="48" />
          <ellipse cx="1362" cy="388" rx="10" ry="36" />
          <ellipse cx="-190" cy="396" rx="12" ry="42" />
          <ellipse cx="-222" cy="406" rx="10" ry="32" />
        </g>
        <g className="cena-pessoa">
          <circle className="cena-luz" cx="840" cy="392" r="46" />
          <path d="M868 356q9 0 11 11l7 41h-36l7-41q2-11 11-11Z" />
          <circle cx="868" cy="347" r="8.5" />
          <path className="cena-cajado" d="M846 356V410" />
          <circle className="cena-lampada" cx="846" cy="372" r="5" />
        </g>
      </g>
    </svg>
  );
}
