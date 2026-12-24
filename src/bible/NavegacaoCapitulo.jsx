import { Button } from 'react-bootstrap';
import { vizinhosDoCapitulo } from './localizacao.js';

/**
 * "Capítulo anterior" e "Próximo capítulo". O vizinho vem da lista de capítulos da API (não de
 * `n - 1` e `n + 1`); sem a lista pronta, nas pontas, com um só capítulo ou com capítulo fora da
 * lista, o botão fica desativado (B4).
 */
export default function NavegacaoCapitulo({ capitulos, pronta, capituloAtual, onNavegar }) {
  const { anterior, proximo } = pronta
    ? vizinhosDoCapitulo(capitulos, capituloAtual)
    : { anterior: null, proximo: null };

  return (
    <nav
      aria-label="Navegação de capítulo"
      className="bible-nav d-flex justify-content-between gap-2 mt-4"
    >
      <Button
        type="button"
        variant="outline-primary"
        disabled={anterior === null}
        onClick={() => onNavegar(anterior)}
        data-testid="capitulo-anterior"
      >
        Capítulo anterior
      </Button>
      <Button
        type="button"
        variant="outline-primary"
        disabled={proximo === null}
        onClick={() => onNavegar(proximo)}
        data-testid="capitulo-proximo"
      >
        Próximo capítulo
      </Button>
    </nav>
  );
}
