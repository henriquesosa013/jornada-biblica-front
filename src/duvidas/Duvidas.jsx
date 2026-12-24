import { useCallback, useRef } from 'react';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import FormularioDeTexto from '../shared/ui/FormularioDeTexto.jsx';
import { useCarregar } from '../shared/useCarregar.js';
import Duvida from './Duvida.jsx';
import { carregarMinhas, enviarDuvida } from './duvidasApi.js';

const CAMPOS = [
  { nome: 'titulo', label: 'Assunto', erro: 'Escreva o assunto.', maxLength: 120 },
  { nome: 'texto', label: 'Sua dúvida', erro: 'Escreva sua dúvida.', rows: 4, maxLength: 2000 },
];

/** Dúvidas: perguntar e ler as respostas. */
export default function Duvidas() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarMinhas(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const tituloRef = useRef(null);

  async function enviar(valores) {
    const result = await enviarDuvida(apiClient, valores);
    if (result.ok) await recarregar();
    return result;
  }

  return (
    <section className="tela-estreita" aria-labelledby="titulo-duvidas" data-testid="tela-duvidas">
      <h1 id="titulo-duvidas" tabIndex={-1} ref={tituloRef}>
        Dúvidas
      </h1>
      <section className="bloco">
        <h2>Enviar uma dúvida</h2>
        <p>Você recebe um aviso quando ela for respondida.</p>
        <FormularioDeTexto
          campos={CAMPOS}
          botao="Enviar"
          enviando="Enviando…"
          sucesso="Dúvida enviada."
          onEnviar={enviar}
          testId="form-duvida"
        />
      </section>
      <section className="bloco">
        <h2>Minhas dúvidas</h2>
        <EstadoDaChamada
          esboco="texto"
          state={estado}
          onRetry={() => {
            tituloRef.current?.focus();
            tentarDeNovo();
          }}
        >
          {dados?.length === 0 ? <p>Você ainda não enviou nenhuma.</p> : null}
          <ul className="lista-calma">
            {dados?.map((duvida) => (
              <Duvida key={duvida.id} duvida={duvida} />
            ))}
          </ul>
        </EstadoDaChamada>
      </section>
    </section>
  );
}
