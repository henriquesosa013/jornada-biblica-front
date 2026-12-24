import { Component, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import Esboco from '../shared/ui/Esboco.jsx';
import { SLOW_TEXT } from '../shared/ui/EstadoDaChamada.jsx';
import Compartilhar from './Compartilhar.jsx';
import { linkBiblia } from './localizacao.js';
import './versiculo.css';
import { carregarVersiculoDoDia } from './versiculoApi.js';

// Pede um versículo a cada vez que o cartão é montado. A limpeza faz a resposta de uma chamada
// substituída ser ignorada (saída da página, primeira das duas execuções do modo estrito).
function useVersiculoDoDia(apiClient) {
  const [guardado, setGuardado] = useState({ estado: 'pendente' });

  useEffect(() => {
    let cancelado = false;
    const guardar = (novo) => {
      if (!cancelado) setGuardado(novo);
    };

    carregarVersiculoDoDia(apiClient, { onState: (estado) => guardar({ estado }) }).then(
      (result) =>
        guardar(result.ok ? { estado: 'pronto', versiculo: result.data } : { estado: 'ausente' }),
      () => guardar({ estado: 'ausente' }),
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient]);

  return guardado;
}

// A região `aria-live` existe desde o começo e envolve a espera e o versículo pronto, para os dois
// serem anunciados sem mover o foco (NFR4.3). Por isso o cartão não usa o `EstadoDaChamada`: em
// qualquer falha o lugar fica vazio, sem mensagem nem botão (AC4.1.2).
function Cartao() {
  const { apiClient } = useServices();
  const { estado, versiculo } = useVersiculoDoDia(apiClient);
  const referencia = versiculo && `${versiculo.book} ${versiculo.chapter}:${versiculo.versiculo}`;

  return (
    <>
      <div aria-live="polite" data-testid="versiculo-do-dia">
        {estado === 'loading' ? (
          <p className="visually-hidden" data-testid="versiculo-carregando">
            Carregando…
          </p>
        ) : null}
        {estado === 'slow' ? (
          <p className="surge text-body-secondary" data-testid="versiculo-demora">
            {SLOW_TEXT}
          </p>
        ) : null}
        {estado === 'pronto' ? (
          <section
            className="versiculo-cartao surge"
            aria-labelledby="titulo-versiculo"
            data-testid="versiculo-cartao"
          >
            <h2 id="titulo-versiculo" className="versiculo-titulo">
              Um versículo para você
            </h2>
            <blockquote className="mb-2">
              <p className="mb-0 text-break">{versiculo.texto}</p>
            </blockquote>
            <p className="mb-0 text-body-secondary text-break">{referencia}</p>
            {/* Só o versículo é anunciado; os botões ficam para quem chegar neles. */}
            <div className="versiculo-acoes" aria-live="off">
              <Link
                to={linkBiblia(versiculo.book, versiculo.chapter)}
                className="btn btn-outline-primary"
              >
                Ler o capítulo
              </Link>
              <Compartilhar texto={`${versiculo.texto} (${referencia})`} />
            </div>
          </section>
        ) : null}
      </div>
      {/* Guarda o lugar do cartão, para o rodapé não descer de repente. */}
      {['pendente', 'loading', 'slow'].includes(estado) ? (
        <div className="versiculo-cartao versiculo-esboco">
          <Esboco tipo="lista" />
        </div>
      ) : null}
    </>
  );
}

// Proteção própria: um erro de desenho no cartão não mostra nada e não derruba a página inicial.
class ProtecaoDoCartao extends Component {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  componentDidCatch() {
    // Mensagem fixa: nenhum dado vai para o console (security-design).
    console.error('Erro ao mostrar o versículo do dia.');
  }

  render() {
    return this.state.falhou ? null : this.props.children;
  }
}

/** Cartão "Um versículo para você" da página inicial (US4.1). */
export default function VersiculoDoDia() {
  return (
    <ProtecaoDoCartao>
      <Cartao />
    </ProtecaoDoCartao>
  );
}
