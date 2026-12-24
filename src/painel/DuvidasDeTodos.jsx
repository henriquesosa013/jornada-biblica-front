import { useCallback, useRef } from 'react';
import Duvida from '../duvidas/Duvida.jsx';
import { carregarTodas, responderDuvida } from '../duvidas/duvidasApi.js';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import FormularioDeTexto from '../shared/ui/FormularioDeTexto.jsx';
import { useCarregar } from '../shared/useCarregar.js';

const CAMPO_RESPOSTA = [
  { nome: 'resposta', label: 'Resposta', erro: 'Escreva a resposta.', rows: 3, maxLength: 4000 },
];

/** Dúvidas de todos, com o campo de resposta. */
export default function DuvidasDeTodos() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarTodas(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const tituloRef = useRef(null);
  // As sem resposta primeiro; dentro de cada grupo segue a ordem da API.
  const ordenadas = dados
    ? [...dados.filter((d) => !d.resposta), ...dados.filter((d) => d.resposta)]
    : [];

  async function responder(id, resposta) {
    const result = await responderDuvida(apiClient, id, resposta);
    if (result.ok) {
      tituloRef.current?.focus();
      await recarregar();
    }
    return result;
  }

  return (
    <section className="bloco" data-testid="duvidas-de-todos">
      <h2 tabIndex={-1} ref={tituloRef}>
        Dúvidas de todos
      </h2>
      <EstadoDaChamada esboco="texto" state={estado} onRetry={tentarDeNovo}>
        {ordenadas.length === 0 ? <p>Ninguém enviou dúvidas.</p> : null}
        <ul className="lista-calma">
          {ordenadas.map((duvida) => (
            <Duvida key={duvida.id} duvida={duvida} autor>
              <FormularioDeTexto
                campos={CAMPO_RESPOSTA}
                botao="Responder"
                enviando="Enviando…"
                sucesso="Resposta enviada."
                onEnviar={({ resposta }) => responder(duvida.id, resposta)}
                testId="form-resposta"
              />
            </Duvida>
          ))}
        </ul>
      </EstadoDaChamada>
    </section>
  );
}
