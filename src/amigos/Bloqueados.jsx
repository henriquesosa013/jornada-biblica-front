import { Button } from 'react-bootstrap';

/** Pessoas bloqueadas. Não aparece para quem nunca bloqueou ninguém. */
export default function Bloqueados({ pessoas, ocupada, onDesbloquear }) {
  if (pessoas.length === 0) return null;
  return (
    <section className="bloco" data-testid="bloqueados">
      <h2>Pessoas bloqueadas</h2>
      <p>Vocês não veem as publicações um do outro nem podem se adicionar.</p>
      <ul className="lista-calma">
        {pessoas.map(({ id, nome }) => (
          <li key={id} className="linha-acao">
            <strong className="text-break">{nome}</strong>
            <Button
              type="button"
              variant="outline-secondary"
              disabled={ocupada}
              aria-label={`Desbloquear ${nome}`}
              onClick={() => onDesbloquear(id)}
            >
              Desbloquear
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
