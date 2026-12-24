import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';

/** Botão para o que não tem volta: o primeiro clique só pergunta. */
export default function BotaoComConfirmacao({
  children,
  pergunta,
  confirmar,
  onConfirmar,
  disabled = false,
  rotulo,
  testId,
}) {
  const [perguntando, setPerguntando] = useState(false);
  const naoRef = useRef(null);
  const botaoRef = useRef(null);
  const devolverRef = useRef(false);

  useEffect(() => {
    if (perguntando) naoRef.current?.focus();
    else if (devolverRef.current) {
      devolverRef.current = false;
      botaoRef.current?.focus();
    }
  }, [perguntando]);

  function fechar() {
    devolverRef.current = true;
    setPerguntando(false);
  }

  if (!perguntando) {
    return (
      <Button
        ref={botaoRef}
        type="button"
        variant="outline-secondary"
        disabled={disabled}
        aria-label={rotulo}
        onClick={() => setPerguntando(true)}
        data-testid={testId}
      >
        {children}
      </Button>
    );
  }
  return (
    <div className="confirmacao surge" role="group" aria-label={pergunta}>
      <span>{pergunta}</span>
      <Button
        type="button"
        variant="outline-primary"
        onClick={() => {
          fechar();
          onConfirmar();
        }}
        data-testid={testId ? `${testId}-sim` : undefined}
      >
        {confirmar}
      </Button>
      <Button ref={naoRef} type="button" variant="outline-secondary" onClick={fechar}>
        Não
      </Button>
    </div>
  );
}
