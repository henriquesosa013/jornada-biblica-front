import { useRef } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import VersiculoDoDia from '../bible/VersiculoDoDia.jsx';
import Cena from '../home/Cena.jsx';
import ComoFunciona from '../home/ComoFunciona.jsx';
import ContinuarLendo from '../home/ContinuarLendo.jsx';
import '../home/home.css';
import PorOndeComecar from '../home/PorOndeComecar.jsx';
import Progresso from '../home/Progresso.jsx';
import useProgresso from '../home/useProgresso.js';
import { useServices, useSession } from '../shared/services.jsx';

function Abertura({ titulo, tituloRef, texto, principal }) {
  return (
    <div className="abertura">
      <div className="abertura-texto">
        <h1 id="titulo-inicio" className="text-break" tabIndex={-1} ref={tituloRef}>
          {titulo}
        </h1>
        <p className="fs-5 mb-4">{texto}</p>
        <div className="d-flex flex-wrap gap-3">
          <Button
            as={Link}
            to={principal.para}
            variant="primary"
            size="lg"
            data-testid="inicio-principal"
          >
            {principal.rotulo}
          </Button>
          <Button
            as={Link}
            to="/biblia"
            variant="outline-primary"
            size="lg"
            data-testid="inicio-secundario"
          >
            Ler a Bíblia
          </Button>
        </div>
      </div>
      <Cena />
    </div>
  );
}

function InicioSemLogin() {
  return (
    <>
      <Abertura
        titulo="Jornada Bíblica"
        texto="Leia a Bíblia e teste o que você sabe."
        principal={{ para: '/criar-conta', rotulo: 'Começar agora' }}
      />
      <div className="inicio-abaixo">
        <ContinuarLendo />
        <PorOndeComecar />
        <ComoFunciona />
      </div>
    </>
  );
}

function InicioComLogin() {
  const { apiClient } = useServices();
  const { estado, dados, tentarDeNovo } = useProgresso(apiClient);
  const tituloRef = useRef(null);

  function repetir() {
    // O botão acionado some; o foco vai para o título antes (NFR4.2).
    tituloRef.current?.focus();
    tentarDeNovo();
  }

  return (
    <>
      <Abertura
        titulo={dados?.nome ? `Olá, ${dados.nome}!` : 'Olá!'}
        tituloRef={tituloRef}
        texto="Que bom ver você de volta. Vamos continuar a jornada?"
        principal={{ para: '/quiz', rotulo: 'Jogar o quiz' }}
      />
      <div className="inicio-abaixo">
        <div className="inicio-par">
          <Progresso estado={estado} dados={dados} onRetry={repetir} />
          <ContinuarLendo />
        </div>
        <PorOndeComecar />
      </div>
    </>
  );
}

// T1: página inicial. O conteúdo muda conforme haja sessão (F1).
export default function Home() {
  const session = useSession();

  return (
    <section aria-labelledby="titulo-inicio" className="inicio" data-testid="tela-inicio">
      {session.status === 'signed-in' ? <InicioComLogin /> : <InicioSemLogin />}
      {/* "Um versículo para você" (contrato 4). A página não espera por ele (NFR1.4); no fim da
          tela, a chegada dele não empurra nada. */}
      <div data-testid="inicio-espaco-versiculo">
        <VersiculoDoDia />
      </div>
    </section>
  );
}
