import { Button } from 'react-bootstrap';
import { MAIOR_LETRA } from './letraGuardada.js';

/**
 * "A−" e "A+" da leitura. No fim da escala o botão continua recebendo foco (aria-disabled), para
 * quem usa o teclado não ser jogado para o começo da página.
 */
export default function TamanhoDaLetra({ tamanho, onMudar }) {
  const botao = (passo, rotulo, texto, noFim) => (
    <Button
      type="button"
      variant="outline-secondary"
      aria-label={rotulo}
      aria-disabled={noFim}
      onClick={() => {
        if (!noFim) onMudar(tamanho + passo);
      }}
    >
      {texto}
    </Button>
  );

  return (
    <div className="bible-letra" role="group" aria-label="Tamanho da letra">
      {botao(-1, 'Diminuir a letra', 'A−', tamanho === 0)}
      {botao(1, 'Aumentar a letra', 'A+', tamanho === MAIOR_LETRA)}
    </div>
  );
}
