import { Link } from 'react-router-dom';
import { lerLeitura } from '../bible/leituraGuardada.js';
import { linkBiblia } from '../bible/localizacao.js';
import Cena from '../home/Cena.jsx';
import ContinuarLendo from '../home/ContinuarLendo.jsx';
import '../home/home.css';

const RECADOS = {
  entrar: ['Que bom ver você de novo', 'Entre para jogar o quiz e encontrar seus amigos.'],
  'criar-conta': [
    'Comece sua jornada',
    'Com a conta, você joga o quiz, participa da comunidade e sobe no ranking.',
  ],
  quiz: ['Pense com calma', 'Aqui não há relógio. Cada resposta certa vale 1 ponto.'],
};

function PainelDaCena({ recado: [titulo, texto] }) {
  return (
    <div className="painel-cena">
      <p className="painel-cena-titulo">{titulo}</p>
      <p>{texto}</p>
      <Cena />
    </div>
  );
}

function SuaLeitura() {
  return (
    <>
      {lerLeitura() ? (
        <ContinuarLendo />
      ) : (
        <div className="inicio-bloco inicio-continuar">
          <h2>Que tal uma leitura?</h2>
          <p>Um capítulo curto para começar.</p>
          <Link to={linkBiblia('Salmos', 23)} className="btn btn-claro">
            Ler Salmos 23
          </Link>
        </div>
      )}
      <Link to="/meus-versiculos" className="link-toque">
        Meus versículos
      </Link>
    </>
  );
}

/**
 * No computador, põe algo ao lado das telas de uma coluna: a cena com um recado ou a leitura da
 * pessoa. No celular fica só a tela; tudo o que está ao lado também se alcança por outros caminhos.
 */
export default function ComLateral({ area, children }) {
  const recado = RECADOS[area];
  return (
    <div className="com-lateral">
      {children}
      <aside className="lateral" aria-label={recado ? 'Recado' : 'Sua leitura'}>
        {recado ? <PainelDaCena recado={recado} /> : <SuaLeitura />}
      </aside>
    </div>
  );
}
