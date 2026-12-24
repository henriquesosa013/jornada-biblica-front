import { useCallback, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AbasDaComunidade from '../app/AbasDaComunidade.jsx';
import { desafiar } from '../batalhas/batalhasApi.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import { aceitarPedido, carregarAmigos, pedirAmizade, removerRelacao } from './amigosApi.js';
import Bloqueados from './Bloqueados.jsx';
import { bloquear, carregarBloqueados, desbloquear } from './bloqueiosApi.js';
import BuscarPessoas from './BuscarPessoas.jsx';

function Grupo({ titulo, relacoes, vazio, children }) {
  if (relacoes.length === 0 && !vazio) return null;
  return (
    <section className="bloco">
      <h2>{titulo}</h2>
      {relacoes.length === 0 ? (
        <p>{vazio}</p>
      ) : (
        <ul className="lista-calma">
          {relacoes.map((relacao) => (
            <li key={relacao.id} className="linha-acao">
              <strong className="text-break">{relacao.pessoa.nome}</strong>
              <div className="acoes">{children(relacao)}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Amigos: procurar pessoas, responder pedidos e desafiar. */
export default function Amigos() {
  const { apiClient } = useServices();
  const navigate = useNavigate();
  const carregar = useCallback((opcoes) => carregarAmigos(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const carregarOsBloqueados = useCallback(
    (opcoes) => carregarBloqueados(apiClient, opcoes),
    [apiClient],
  );
  // Se falhar, só a lista de bloqueados não aparece.
  const bloqueados = useCarregar(carregarOsBloqueados);
  const { ocupada, falha, executar } = useAcao();
  const tituloRef = useRef(null);
  const parado = ocupada !== null;

  // Depois da ação a linha muda de grupo ou some: o foco vai para o título.
  async function agir(id, fazer) {
    const result = await executar(id, fazer);
    if (result.kind === 'busy' || result.kind === 'session-expired') return;
    tituloRef.current?.focus();
    // Também depois de uma falha: a lista pode ter mudado do outro lado.
    await Promise.all([recarregar(), bloqueados.recarregar()]);
  }

  const aceitar = (id) => agir(id, () => aceitarPedido(apiClient, id));
  const remover = (id) => agir(id, () => removerRelacao(apiClient, id));

  async function chamarParaBatalha(pessoaId) {
    const result = await executar(pessoaId, () => desafiar(apiClient, pessoaId));
    if (result.ok) navigate(`/batalhas/${result.data.id}`);
  }

  const de = (grupo, pessoaId) => dados?.[grupo].find((r) => r.pessoa.id === pessoaId);
  function situacaoDe(pessoaId) {
    if (de('amigos', pessoaId)) return 'amigo';
    if (de('enviados', pessoaId)) return 'enviado';
    return de('recebidos', pessoaId) ? 'recebido' : null;
  }

  return (
    <section className="tela-estreita" aria-labelledby="titulo-amigos" data-testid="tela-amigos">
      <AbasDaComunidade />
      <h1 id="titulo-amigos" tabIndex={-1} ref={tituloRef}>
        Amigos
      </h1>
      {falha ? (
        <AvisoNaTela variant="error">
          {falha === 'conflict'
            ? 'Vocês já têm uma batalha aberta. Veja em Batalhas.'
            : 'Não deu certo. Tente de novo.'}
        </AvisoNaTela>
      ) : null}
      <EstadoDaChamada
        esboco="lista"
        state={estado}
        onRetry={() => {
          tituloRef.current?.focus();
          tentarDeNovo();
        }}
      >
        {dados ? (
          <>
            <Grupo titulo="Querem ser seus amigos" relacoes={dados.recebidos}>
              {({ id, pessoa }) => (
                <>
                  <Button
                    type="button"
                    disabled={parado}
                    aria-label={`Aceitar ${pessoa.nome}`}
                    onClick={() => aceitar(id)}
                    data-testid="aceitar"
                  >
                    Aceitar
                  </Button>
                  <Button
                    type="button"
                    variant="outline-secondary"
                    disabled={parado}
                    aria-label={`Recusar ${pessoa.nome}`}
                    onClick={() => remover(id)}
                    data-testid="recusar"
                  >
                    Recusar
                  </Button>
                  <BotaoComConfirmacao
                    rotulo={`Bloquear ${pessoa.nome}`}
                    pergunta="Bloquear? Vocês deixam de se ver."
                    confirmar="Sim, bloquear"
                    onConfirmar={() => agir(id, () => bloquear(apiClient, pessoa.id))}
                    disabled={parado}
                    testId="bloquear"
                  >
                    Bloquear
                  </BotaoComConfirmacao>
                </>
              )}
            </Grupo>
            <Grupo
              titulo="Meus amigos"
              relacoes={dados.amigos}
              vazio="Você ainda não tem amigos aqui. Procure alguém pelo nome."
            >
              {({ id, pessoa }) => (
                <>
                  <Button
                    type="button"
                    variant="outline-primary"
                    disabled={parado}
                    aria-label={`Desafiar ${pessoa.nome} para uma batalha`}
                    onClick={() => chamarParaBatalha(pessoa.id)}
                    data-testid="desafiar"
                  >
                    Desafiar
                  </Button>
                  <BotaoComConfirmacao
                    rotulo={`Desfazer amizade com ${pessoa.nome}`}
                    pergunta="Desfazer a amizade?"
                    confirmar="Sim, desfazer"
                    onConfirmar={() => remover(id)}
                    disabled={parado}
                    testId="desfazer"
                  >
                    Desfazer
                  </BotaoComConfirmacao>
                </>
              )}
            </Grupo>
            <BuscarPessoas
              situacaoDe={situacaoDe}
              ocupada={parado}
              onAdicionar={(id) => agir(id, () => pedirAmizade(apiClient, id))}
              onAceitar={(pessoaId) => aceitar(de('recebidos', pessoaId).id)}
            />
            <Grupo titulo="Pedidos que você enviou" relacoes={dados.enviados}>
              {({ id, pessoa }) => (
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={parado}
                  aria-label={`Cancelar o pedido para ${pessoa.nome}`}
                  onClick={() => remover(id)}
                  data-testid="cancelar-pedido"
                >
                  Cancelar
                </Button>
              )}
            </Grupo>
            <Bloqueados
              pessoas={bloqueados.dados ?? []}
              ocupada={parado}
              onDesbloquear={(id) => agir(id, () => desbloquear(apiClient, id))}
            />
          </>
        ) : null}
      </EstadoDaChamada>
    </section>
  );
}
