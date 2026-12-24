import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { quando } from '../shared/datas.js';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useCarregar } from '../shared/useCarregar.js';
import { carregarAvisos, marcarVistos } from './avisosApi.js';

const DESTINOS = {
  amizade: { to: '/amigos', label: 'Ver amigos' },
  batalha: { to: '/batalhas', label: 'Ver batalhas' },
  duvida: { to: '/duvidas', label: 'Ver a resposta' },
};

/** Avisos: os gerais e os da pessoa. Abrir a tela marca os que apareceram como vistos. */
export default function Avisos() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarAvisos(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo } = useCarregar(carregar);
  const tituloRef = useRef(null);
  const maisNovo = dados?.[0]?.data;

  useEffect(() => {
    // Se falhar, eles só continuam como novos na próxima visita.
    if (maisNovo) marcarVistos(apiClient, maisNovo);
  }, [apiClient, maisNovo]);

  return (
    <section className="tela-estreita" aria-labelledby="titulo-avisos" data-testid="tela-avisos">
      <h1 id="titulo-avisos" tabIndex={-1} ref={tituloRef}>
        Avisos
      </h1>
      <EstadoDaChamada
        esboco="texto"
        state={estado}
        onRetry={() => {
          tituloRef.current?.focus();
          tentarDeNovo();
        }}
      >
        {dados?.length === 0 ? <p data-testid="avisos-vazio">Nenhum aviso por enquanto.</p> : null}
        <ul className="lista-calma" aria-label="Avisos">
          {dados?.map((aviso) => {
            const destino = DESTINOS[aviso.tipo];
            return (
              <li key={aviso.id} data-testid="aviso">
                <h2 className="text-break">
                  {aviso.novo ? <span className="novo">Novo</span> : null}
                  {aviso.titulo}
                </h2>
                <p className="texto-livre">{aviso.texto}</p>
                <p className="nota">{quando(aviso.data)}</p>
                {destino ? (
                  <Link to={destino.to} className="link-toque">
                    {destino.label}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </EstadoDaChamada>
    </section>
  );
}
