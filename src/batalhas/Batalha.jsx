import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import PerguntaAtual from '../quiz/PerguntaAtual.jsx';
import '../quiz/quiz.css';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useCarregar } from '../shared/useCarregar.js';
import './batalhas.css';
import { carregarBatalhas, proximaPergunta, responderBatalha } from './batalhasApi.js';
import Relogio from './Relogio.jsx';
import { RESULTADOS, acertosDe, duracao, explicacao } from './textos.js';

function Resultado({ batalha, tituloRef }) {
  const { situacao, resultado, adversario, acertos, tempoMs } = batalha;
  const encerrada = situacao === 'encerrada';
  const porque = encerrada ? explicacao(batalha) : null;
  return (
    <div data-testid="batalha-resultado">
      <h2 tabIndex={-1} ref={tituloRef}>
        {encerrada ? RESULTADOS[resultado] : 'Pronto! Você terminou.'}
      </h2>
      {porque ? <p>{porque}</p> : null}
      <dl className="dados">
        <dt>Você</dt>
        <dd>
          {acertosDe(acertos)} em {duracao(tempoMs)}
        </dd>
        <dt className="text-break">{adversario}</dt>
        <dd>
          {encerrada
            ? `${acertosDe(batalha.adversarioAcertos)} em ${duracao(batalha.adversarioTempoMs)}`
            : 'Ainda não terminou. Você recebe um aviso com o resultado.'}
        </dd>
      </dl>
      <Button as={Link} to="/batalhas" className="mt-4" data-testid="voltar-batalhas">
        Voltar às batalhas
      </Button>
    </div>
  );
}

function Preparar({ batalha, abrindo, onComecar }) {
  return (
    <div data-testid="batalha-preparar">
      <ul>
        <li>São {batalha.total} perguntas, com até 2 minutos em cada uma.</li>
        <li>O tempo começa quando a pergunta aparece, e não para se você sair da tela.</li>
        <li>Entre uma pergunta e outra você pode descansar.</li>
      </ul>
      {batalha.respondidas > 0 ? (
        <p>
          Você já respondeu {batalha.respondidas} de {batalha.total}.
        </p>
      ) : null}
      <Button type="button" disabled={abrindo} onClick={onComecar} data-testid="comecar">
        {abrindo ? 'Abrindo…' : batalha.respondidas > 0 ? 'Continuar' : 'Começar'}
      </Button>
    </div>
  );
}

const PERGUNTA_NOVA = { fase: 'escolhendo', escolha: null, certa: null, acertou: null };

function Jogo({ inicial }) {
  const { apiClient } = useServices();
  const [batalha, setBatalha] = useState(inicial);
  const [atual, setAtual] = useState(null); // {posicao, pergunta, fim}
  const [resposta, setResposta] = useState(PERGUNTA_NOVA);
  const [aviso, setAviso] = useState(null);
  const [abrindo, setAbrindo] = useState(false);
  const [falhouAbrir, setFalhouAbrir] = useState(false);
  const travaRef = useRef(false);

  // Mesmo desenho do Quiz: quem muda a tela anota o destino do foco, aplicado depois de desenhar.
  const destinoRef = useRef(null);
  const perguntaRef = useRef(null);
  const caixaRef = useRef(null);
  const botaoRef = useRef(null);
  const fimRef = useRef(null);
  useEffect(() => {
    const destino = destinoRef.current;
    if (destino === null) return;
    const alvo = { pergunta: perguntaRef, caixa: caixaRef, botao: botaoRef, fim: fimRef }[destino];
    if (!alvo.current) return;
    destinoRef.current = null;
    alvo.current.focus();
  });

  async function abrir() {
    if (travaRef.current) return;
    travaRef.current = true;
    setAbrindo(true);
    setFalhouAbrir(false);
    const result = await proximaPergunta(apiClient, batalha.id);
    travaRef.current = false;
    setAbrindo(false);
    if (!result.ok) {
      if (result.kind !== 'session-expired') setFalhouAbrir(true);
      return;
    }
    const { atual: nova } = result.data;
    destinoRef.current = nova ? 'pergunta' : 'fim';
    setBatalha(result.data.batalha);
    setAtual(nova && { ...nova, fim: Date.now() + nova.restaMs });
    setResposta(PERGUNTA_NOVA);
    setAviso(null);
  }

  async function enviar() {
    if (travaRef.current) return;
    travaRef.current = true;
    if (resposta.fase === 'falhou') destinoRef.current = 'botao';
    setResposta((r) => ({ ...r, fase: 'enviando' }));
    setAviso(null);
    const result = await responderBatalha(
      apiClient,
      batalha.id,
      { posicao: atual.posicao, answer: resposta.escolha },
      { onState: setAviso },
    );
    travaRef.current = false;
    if (result.ok) {
      const { acertou, certa, esgotou, batalha: nova } = result.data;
      destinoRef.current = 'caixa';
      setBatalha(nova);
      setResposta((r) => ({ ...r, fase: 'respondida', acertou, certa, esgotou }));
    } else if (result.kind === 'conflict') {
      // Respondida em outra aba, ou o prazo da batalha acabou: a API diz onde estamos.
      await abrir();
    } else if (result.kind !== 'session-expired') {
      setResposta((r) => ({ ...r, fase: 'falhou' }));
    }
  }

  function avancar() {
    if (batalha.situacao === 'jogar') {
      abrir();
      return;
    }
    destinoRef.current = 'fim';
    setAtual(null);
  }

  const erroAoAbrir = falhouAbrir ? (
    <AvisoNaTela variant="error" className="mt-3">
      Não foi possível abrir a pergunta. Tente de novo.
    </AvisoNaTela>
  ) : null;

  if (!atual) {
    if (batalha.situacao !== 'jogar') return <Resultado batalha={batalha} tituloRef={fimRef} />;
    return (
      <>
        <Preparar batalha={batalha} abrindo={abrindo} onComecar={abrir} />
        {erroAoAbrir}
      </>
    );
  }

  const { fase, escolha, certa, acertou, esgotou } = resposta;
  return (
    <>
      {fase === 'respondida' ? (
        <p className="relogio">{esgotou ? 'O tempo acabou.' : 'Tempo parado.'}</p>
      ) : (
        <Relogio
          key={atual.posicao}
          fim={atual.fim}
          parado={fase !== 'escolhendo'}
          onFim={enviar}
        />
      )}
      <PerguntaAtual
        pergunta={atual.pergunta}
        posicao={atual.posicao}
        total={batalha.total}
        escolha={escolha}
        fasePergunta={fase}
        certa={certa}
        resultado={acertou ? 'acertou' : 'errou'}
        aviso={aviso}
        onEscolher={(indice) =>
          setResposta((r) => (r.fase === 'escolhendo' ? { ...r, escolha: indice } : r))
        }
        onResponder={enviar}
        onAvancar={avancar}
        onTentarDeNovo={enviar}
        tituloRef={perguntaRef}
        caixaRef={caixaRef}
        botaoRef={botaoRef}
      />
      {erroAoAbrir}
    </>
  );
}

/** Uma batalha: explicação, perguntas com tempo e resultado. */
export default function Batalha() {
  const { id } = useParams();
  const { apiClient } = useServices();
  const carregar = useCallback(
    async (opcoes) => {
      const result = await carregarBatalhas(apiClient, opcoes);
      if (!result.ok) return result;
      return { ok: true, data: { batalha: result.data.batalhas.find((b) => b.id === id) ?? null } };
    },
    [apiClient, id],
  );
  const { estado, dados, tentarDeNovo } = useCarregar(carregar);
  const tituloRef = useRef(null);
  const batalha = dados?.batalha;

  return (
    <section className="tela-estreita" aria-labelledby="titulo-batalha" data-testid="tela-batalha">
      <h1 id="titulo-batalha" className="text-break" tabIndex={-1} ref={tituloRef}>
        {batalha ? `Batalha com ${batalha.adversario}` : 'Batalha'}
      </h1>
      <EstadoDaChamada
        esboco="texto"
        state={estado}
        onRetry={() => {
          tituloRef.current?.focus();
          tentarDeNovo();
        }}
      >
        {batalha ? (
          <Jogo key={batalha.id} inicial={batalha} />
        ) : (
          <>
            <p>Essa batalha não existe mais.</p>
            <Link to="/batalhas" className="link-toque">
              Ver as batalhas
            </Link>
          </>
        )}
      </EstadoDaChamada>
    </section>
  );
}
