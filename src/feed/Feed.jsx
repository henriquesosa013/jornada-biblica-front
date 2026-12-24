import { useCallback, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import AbasDaComunidade from '../app/AbasDaComunidade.jsx';
import { quando } from '../shared/datas.js';
import { useServices } from '../shared/services.jsx';
import { useSouAdmin } from '../shared/souAdmin.js';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import { bloquear } from '../amigos/bloqueiosApi.js';
import DenunciarOuBloquear from './DenunciarOuBloquear.jsx';
import { apagarPublicacao, carregarFeed, denunciar } from './feedApi.js';
import Publicar from './Publicar.jsx';

function Publicacao({ publicacao, podeApagar, ocupada, onApagar, onDenunciar, onBloquear }) {
  const { autor, autorId, data, texto, foto, minha, emAnalise } = publicacao;
  return (
    <li data-testid="publicacao">
      <p className="linha-autor">
        <strong>{autor}</strong> <span className="nota">{quando(data)}</span>
      </p>
      <p className="texto-livre">{texto}</p>
      {foto ? <img className="foto" src={foto} alt={`Foto de ${autor}`} loading="lazy" /> : null}
      {emAnalise ? (
        <p className="nota">Em análise: outras pessoas não veem até o administrador conferir.</p>
      ) : null}
      {!minha && autorId ? (
        <DenunciarOuBloquear
          autor={autor}
          ocupada={ocupada}
          onDenunciar={onDenunciar}
          onBloquear={onBloquear}
        />
      ) : null}
      {podeApagar ? (
        <BotaoComConfirmacao
          pergunta="Apagar esta publicação?"
          confirmar="Sim, apagar"
          onConfirmar={onApagar}
          disabled={ocupada}
          testId="apagar-publicacao"
        >
          Apagar
        </BotaoComConfirmacao>
      ) : null}
    </li>
  );
}

/** Feed: o que as pessoas publicaram, das mais novas para as mais antigas. */
export default function Feed() {
  const { apiClient } = useServices();
  const admin = useSouAdmin();
  const carregar = useCallback((opcoes) => carregarFeed(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  // Páginas mais antigas, pedidas por "Ver mais antigas"
  const [antigas, setAntigas] = useState({ publicacoes: [], temMais: null });
  const [feito, setFeito] = useState(null);
  const tituloRef = useRef(null);

  const recentes = dados?.publicacoes ?? [];
  const vistas = new Set(recentes.map((p) => p.id));
  const publicacoes = [...recentes, ...antigas.publicacoes.filter((p) => !vistas.has(p.id))];
  const temMais = antigas.temMais ?? dados?.temMais;

  async function verMais() {
    const antes = publicacoes.at(-1).id;
    const result = await executar('mais', () => carregarFeed(apiClient, { antes }));
    if (!result.ok) return;
    setAntigas((atual) => ({
      publicacoes: [...atual.publicacoes, ...result.data.publicacoes],
      temMais: result.data.temMais,
    }));
  }

  async function recomecar() {
    if (await recarregar()) setAntigas({ publicacoes: [], temMais: null });
  }

  // A publicação some da lista: o foco vai para o título e a tela diz o que aconteceu.
  async function agir(id, fazer, texto) {
    setFeito(null);
    const result = await executar(id, fazer);
    if (!result.ok) return;
    setFeito(texto);
    tituloRef.current?.focus();
    await recomecar();
  }

  return (
    <section className="tela-estreita" aria-labelledby="titulo-feed" data-testid="tela-feed">
      <AbasDaComunidade />
      <h1 id="titulo-feed" tabIndex={-1} ref={tituloRef}>
        Feed
      </h1>
      <Publicar onPublicado={recomecar} />
      <EstadoDaChamada
        esboco="texto"
        state={estado}
        onRetry={() => {
          tituloRef.current?.focus();
          tentarDeNovo();
        }}
      >
        {falha ? <AvisoNaTela variant="error">Não deu certo. Tente de novo.</AvisoNaTela> : null}
        {feito ? <AvisoNaTela variant="success">{feito}</AvisoNaTela> : null}
        {publicacoes.length === 0 ? (
          <p data-testid="feed-vazio">Ninguém publicou ainda. Que tal ser a primeira pessoa?</p>
        ) : (
          <ul className="lista-calma" aria-label="Publicações">
            {publicacoes.map((p) => (
              <Publicacao
                key={p.id}
                publicacao={p}
                podeApagar={p.minha || admin}
                ocupada={ocupada !== null}
                onApagar={() =>
                  agir(p.id, () => apagarPublicacao(apiClient, p.id), 'Publicação apagada.')
                }
                onDenunciar={(motivo) =>
                  agir(
                    p.id,
                    () => denunciar(apiClient, p.id, motivo),
                    'Denúncia enviada. Você não vai mais ver essa publicação.',
                  )
                }
                onBloquear={() =>
                  agir(
                    p.id,
                    () => bloquear(apiClient, p.autorId),
                    `${p.autor}: pessoa bloqueada. Para desfazer, vá em Amigos.`,
                  )
                }
              />
            ))}
          </ul>
        )}
        {temMais ? (
          <Button
            type="button"
            variant="outline-primary"
            disabled={ocupada !== null}
            onClick={verMais}
            data-testid="ver-mais"
          >
            {ocupada === 'mais' ? 'Carregando…' : 'Ver mais antigas'}
          </Button>
        ) : null}
      </EstadoDaChamada>
    </section>
  );
}
