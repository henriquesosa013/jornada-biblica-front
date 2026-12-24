import { useState } from 'react';
import { Button } from 'react-bootstrap';

const RECADOS = { copiado: 'Copiado.', falhou: 'Não foi possível copiar.' };

/** Abre o compartilhar do aparelho (WhatsApp e outros); onde ele não existe, copia o texto. */
export default function Compartilhar({ texto }) {
  const [recado, setRecado] = useState(null);

  async function compartilhar() {
    setRecado(null);
    try {
      if (navigator.share) {
        await navigator.share({ text: texto });
      } else {
        await navigator.clipboard.writeText(texto);
        setRecado('copiado');
      }
    } catch (erro) {
      // Fechar a janela de compartilhar não é uma falha.
      if (erro?.name !== 'AbortError') setRecado('falhou');
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline-primary"
        onClick={compartilhar}
        data-testid="compartilhar"
      >
        Compartilhar
      </Button>
      <span role="status">{RECADOS[recado]}</span>
    </>
  );
}
