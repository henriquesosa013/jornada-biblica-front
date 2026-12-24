import { useState } from 'react';
import { Button } from 'react-bootstrap';

/** Fim da leitura: a pessoa diz que leu o capítulo e vê quanto do livro já leu. */
export default function CapituloLido({ livro, lido, lidos, total, onMarcar }) {
  const [falhou, setFalhou] = useState(false);

  return (
    <div className="capitulo-lido" data-testid="capitulo-lido">
      <Button
        type="button"
        variant={lido ? 'outline-primary' : 'primary'}
        aria-pressed={lido}
        onClick={() => setFalhou(!onMarcar(!lido))}
        data-testid="marcar-lido"
      >
        {lido ? '✓ Capítulo lido' : 'Marcar como lido'}
      </Button>
      <p className="mb-0" role="status">
        {falhou ? 'Este navegador não deixou guardar.' : null}
        {!falhou && lidos === total ? `Você leu ${livro} inteiro!` : null}
        {!falhou && lidos > 0 && lidos < total
          ? `${lidos} de ${total} capítulos de ${livro}`
          : null}
      </p>
    </div>
  );
}
