/** O símbolo do site: o sol, a colina e o caminho da página inicial. O nome vem ao lado, em texto. */
export default function Marca() {
  return (
    <svg className="marca" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle className="marca-sol" cx="18" cy="12" r="6.5" />
      <path className="marca-colina" d="M0 20c8-4 14 1 20-1s8-2 12-1v14H0z" />
      <path className="marca-caminho" d="M9 32c4-3 11-3 10-6s-6-3-2-7h1.5c-2 4 6 4 6 7s-3 4-5 6z" />
    </svg>
  );
}
