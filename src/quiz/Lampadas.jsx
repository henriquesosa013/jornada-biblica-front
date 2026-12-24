/**
 * Uma lâmpada para cada pergunta contada, acesa nas certas ("Lâmpada para os meus pés"). É só
 * desenho: o resultado está escrito logo abaixo.
 */
export default function Lampadas({ acesas, total }) {
  if (total === 0) return null;
  return (
    <div
      className={`quiz-lampadas${acesas === total ? ' quiz-lampadas-todas' : ''}`}
      aria-hidden="true"
      data-testid="quiz-lampadas"
    >
      {Array.from({ length: total }, (_, i) => (
        <svg key={i} viewBox="0 0 64 64" className={i < acesas ? 'quiz-lampada-acesa' : undefined}>
          <circle className="quiz-lampada-luz" cx="32" cy="24" r="22" />
          <path
            className="quiz-lampada-chama"
            d="M32 8c7 8 9 12 9 17a9 9 0 0 1-18 0c0-5 2-9 9-17Z"
          />
          <path
            className="quiz-lampada-base"
            d="M12 40h40c0 9-8 15-15 15h-10c-7 0-15-6-15-15ZM24 58h16"
          />
        </svg>
      ))}
    </div>
  );
}
