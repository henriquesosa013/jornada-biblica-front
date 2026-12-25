import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

/** Fim de todas as telas: as colinas da página inicial, um versículo e a privacidade. */
export default function Rodape() {
  return (
    <footer className="rodape" data-testid="rodape">
      <svg
        className="rodape-colinas"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path className="cena-meio" d="M0 60C240 8 480 70 760 40S1240 4 1440 34V90H0Z" />
        <path className="cena-perto" d="M0 78C300 34 620 92 900 64S1280 44 1440 66V91H0Z" />
      </svg>
      <div className="rodape-chao">
        <Container className="rodape-conteudo">
          <blockquote>
            <p>
              A tua palavra é lâmpada que ilumina os meus passos e luz que clareia o meu caminho.
            </p>
            <cite>Salmos 119:105</cite>
          </blockquote>
          <Link to="/privacidade" className="link-toque" data-testid="rodape-privacidade">
            Privacidade
          </Link>
        </Container>
      </div>
    </footer>
  );
}
