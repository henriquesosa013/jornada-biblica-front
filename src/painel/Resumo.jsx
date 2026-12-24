import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useCarregar } from '../shared/useCarregar.js';
import { carregarResumo } from './painelApi.js';

const plural = (total, um, varios) => (total === 1 ? `1 ${um}` : `${total} ${varios}`);

function Espera({ dados }) {
  const { denuncias, duvidas } = dados;
  if (denuncias + duvidas === 0) return <p>Nada esperando por você.</p>;
  return (
    <ul className="lista-calma" data-testid="espera">
      {denuncias > 0 ? (
        <li className="linha-acao">
          <strong>{plural(denuncias, 'publicação denunciada', 'publicações denunciadas')}</strong>
          <Link to="/painel/denuncias" className="link-toque">
            Ver denúncias
          </Link>
        </li>
      ) : null}
      {duvidas > 0 ? (
        <li className="linha-acao">
          <strong>{plural(duvidas, 'dúvida sem resposta', 'dúvidas sem resposta')}</strong>
          <Link to="/painel/duvidas" className="link-toque">
            Responder
          </Link>
        </li>
      ) : null}
    </ul>
  );
}

/** O que espera por quem administra e os números do site. */
export default function Resumo() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarResumo(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo } = useCarregar(carregar);

  return (
    <EstadoDaChamada esboco="lista" state={estado} onRetry={tentarDeNovo}>
      {dados ? (
        <>
          <section className="bloco">
            <h2>Esperando por você</h2>
            <Espera dados={dados} />
          </section>
          <section className="bloco">
            <h2>Números do site</h2>
            <dl className="dados" data-testid="numeros">
              <dt>Pessoas com conta</dt>
              <dd>
                {dados.pessoas} ({plural(dados.novas, 'nova', 'novas')} nos últimos 7 dias)
              </dd>
              <dt>Contas suspensas</dt>
              <dd>{dados.suspensas}</dd>
              <dt>Respostas no quiz</dt>
              <dd>{dados.respostas}</dd>
              <dt>Perguntas do quiz</dt>
              <dd>{dados.perguntas}</dd>
              <dt>Batalhas</dt>
              <dd>{dados.batalhas}</dd>
              <dt>Publicações no feed</dt>
              <dd>{dados.publicacoes}</dd>
            </dl>
          </section>
        </>
      ) : null}
    </EstadoDaChamada>
  );
}
