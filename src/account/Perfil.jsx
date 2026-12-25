import { useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useServices } from '../shared/services.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import ApagarConta from './ApagarConta.jsx';
import { carregarPerfil } from './perfilApi.js';

// O resultado guardado leva a tentativa a que pertence: "Tentar de novo" volta a pendente na mesma
// renderização. A limpeza faz a resposta de uma chamada substituída ser ignorada (saída da tela,
// primeira das duas execuções do modo estrito). Nada do perfil sai da memória da tela (NFR5.1).
function usePerfil(apiClient) {
  const [tentativa, setTentativa] = useState(0);
  const [guardado, setGuardado] = useState(null);

  useEffect(() => {
    let cancelado = false;
    const guardar = (resto) => {
      if (!cancelado) setGuardado({ tentativa, ...resto });
    };

    carregarPerfil(apiClient, { onState: (estado) => guardar({ estado }) }).then(
      (result) => {
        if (result.ok) guardar({ estado: 'ready', perfil: result.data });
        // `session-expired`: a base já está levando a Entrar; aqui nada muda (NFR5.4).
        else if (result.kind !== 'session-expired') guardar({ estado: 'error' });
      },
      () => guardar({ estado: 'error' }),
    );

    return () => {
      cancelado = true;
    };
  }, [apiClient, tentativa]);

  const atual = guardado?.tentativa === tentativa ? guardado : null;
  return {
    estado: atual?.estado ?? 'pendente',
    perfil: atual?.perfil,
    tentarDeNovo: () => setTentativa((valor) => valor + 1),
  };
}

function MinhaConta() {
  const [apagando, setApagando] = useState(false);
  const botaoRef = useRef(null);
  const voltouRef = useRef(false);

  // Quem desiste volta ao botão de onde saiu.
  useEffect(() => {
    if (!apagando && voltouRef.current) botaoRef.current?.focus();
  }, [apagando]);

  return (
    <section className="bloco mt-4" aria-labelledby="titulo-apagar">
      <h2 id="titulo-apagar">Apagar minha conta</h2>
      {apagando ? (
        <ApagarConta
          onCancelar={() => {
            voltouRef.current = true;
            setApagando(false);
          }}
        />
      ) : (
        <>
          <p>Apaga a conta e tudo o que é seu no site.</p>
          <Button
            ref={botaoRef}
            type="button"
            variant="outline-secondary"
            onClick={() => setApagando(true)}
            data-testid="apagar-conta"
          >
            Quero apagar
          </Button>
        </>
      )}
    </section>
  );
}

/** Tela Perfil (T9), protegida por login: os dados de quem entrou (US5.1) e apagar a conta. */
export default function Perfil() {
  const { apiClient } = useServices();
  const { estado, perfil, tentarDeNovo } = usePerfil(apiClient);
  const tituloRef = useRef(null);

  function repetir() {
    // O botão acionado some; o foco vai para o título antes (NFR4.2).
    tituloRef.current?.focus();
    tentarDeNovo();
  }

  return (
    <section className="tela-estreita" aria-labelledby="titulo-perfil" data-testid="tela-perfil">
      <h1 id="titulo-perfil" tabIndex={-1} ref={tituloRef} data-testid="perfil-titulo">
        Perfil
      </h1>
      <EstadoDaChamada esboco="lista" state={estado} onRetry={repetir}>
        {perfil ? (
          <>
            <dl className="dados" data-testid="perfil-dados">
              <dt>Nome</dt>
              <dd className="text-break">{perfil.name}</dd>
              <dt>E-mail</dt>
              <dd className="text-break">{perfil.email}</dd>
              <dt>Pontuação</dt>
              <dd>{perfil.score}</dd>
            </dl>
            <MinhaConta />
          </>
        ) : null}
      </EstadoDaChamada>
    </section>
  );
}
