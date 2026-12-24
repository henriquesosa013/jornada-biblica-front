import { useCallback } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import { carregarSouAdmin } from '../shared/souAdmin.js';
import Abas from '../shared/ui/Abas.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useCarregar } from '../shared/useCarregar.js';
import AvisosGerais from './AvisosGerais.jsx';
import Denuncias from './Denuncias.jsx';
import DuvidasDeTodos from './DuvidasDeTodos.jsx';
import Perguntas from './Perguntas.jsx';
import Pessoas from './Pessoas.jsx';
import Resumo from './Resumo.jsx';

const ABAS = [
  { path: '/painel', label: 'Resumo' },
  { path: '/painel/denuncias', label: 'Denúncias' },
  { path: '/painel/duvidas', label: 'Dúvidas' },
  { path: '/painel/avisos', label: 'Avisos' },
  { path: '/painel/pessoas', label: 'Pessoas' },
  { path: '/painel/perguntas', label: 'Perguntas' },
];

/**
 * Painel de quem administra. Esconder a tela é só cortesia: a API recusa cada chamada de quem não
 * tem a permissão, que só se dá direto no banco de dados.
 */
export default function Painel() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarSouAdmin(apiClient, opcoes), [apiClient]);
  const { estado, dados: admin, tentarDeNovo } = useCarregar(carregar);

  return (
    <section className="tela-estreita" aria-labelledby="titulo-painel" data-testid="tela-painel">
      <h1 id="titulo-painel">Painel</h1>
      <EstadoDaChamada esboco="lista" state={estado} onRetry={tentarDeNovo}>
        {admin ? (
          <>
            <Abas rotulo="Painel" abas={ABAS} />
            <Routes>
              <Route index element={<Resumo />} />
              <Route path="denuncias" element={<Denuncias />} />
              <Route path="duvidas" element={<DuvidasDeTodos />} />
              <Route path="avisos" element={<AvisosGerais />} />
              <Route path="pessoas" element={<Pessoas />} />
              <Route path="perguntas" element={<Perguntas />} />
              <Route path="*" element={<Navigate to="/painel" replace />} />
            </Routes>
          </>
        ) : (
          <p data-testid="painel-negado">Esta área é só para quem administra o site.</p>
        )}
      </EstadoDaChamada>
    </section>
  );
}
