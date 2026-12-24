import { useCallback, useRef } from 'react';
import { Button } from 'react-bootstrap';
import { apagarPublicacao } from '../feed/feedApi.js';
import { MOTIVOS } from '../feed/motivos.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import { carregarDenuncias, manterPublicacao, suspender } from './painelApi.js';

const motivosDe = (denuncia) =>
  denuncia.motivos.map(([motivo, total]) => `${MOTIVOS[motivo] ?? motivo} (${total})`).join('; ');

/** Publicações denunciadas: manter, apagar ou suspender quem publicou. */
export default function Denuncias() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarDenuncias(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  const tituloRef = useRef(null);
  const parado = ocupada !== null;

  async function agir(id, fazer) {
    const result = await executar(id, fazer);
    if (!result.ok) return;
    tituloRef.current?.focus();
    await recarregar();
  }

  return (
    <section className="bloco">
      <h2 tabIndex={-1} ref={tituloRef}>
        Publicações denunciadas
      </h2>
      <p>Com 3 denúncias, a publicação some do feed até você decidir.</p>
      {falha ? <AvisoNaTela variant="error">Não deu certo. Tente de novo.</AvisoNaTela> : null}
      <EstadoDaChamada esboco="texto" state={estado} onRetry={tentarDeNovo}>
        {dados?.length === 0 ? <p data-testid="sem-denuncias">Nenhuma denúncia.</p> : null}
        <ul className="lista-calma">
          {dados?.map((denuncia) => {
            const { id, autor, existe } = denuncia;
            return (
              <li key={id} data-testid="denuncia">
                <h3 className="text-break">{autor?.nome ?? 'Pessoa que saiu'}</h3>
                <p className="texto-livre">{denuncia.texto}</p>
                {denuncia.foto ? (
                  <img className="foto" src={denuncia.foto} alt="Foto denunciada" />
                ) : null}
                <p className="nota">
                  {denuncia.total === 1 ? '1 denúncia' : `${denuncia.total} denúncias`}:{' '}
                  {motivosDe(denuncia)}
                </p>
                {denuncia.escondida ? <p className="nota">Escondida do feed.</p> : null}
                {existe ? null : <p className="nota">A pessoa já apagou esta publicação.</p>}
                <div className="acoes">
                  <Button
                    type="button"
                    variant="outline-secondary"
                    disabled={parado}
                    onClick={() => agir(id, () => manterPublicacao(apiClient, id))}
                    data-testid="manter"
                  >
                    {existe ? 'Manter no feed' : 'Encerrar'}
                  </Button>
                  {existe ? (
                    <BotaoComConfirmacao
                      pergunta="Apagar para todos?"
                      confirmar="Sim, apagar"
                      onConfirmar={() => agir(id, () => apagarPublicacao(apiClient, id))}
                      disabled={parado}
                      testId="apagar-denunciada"
                    >
                      Apagar publicação
                    </BotaoComConfirmacao>
                  ) : null}
                  {autor && !autor.admin && !autor.suspensa ? (
                    <BotaoComConfirmacao
                      pergunta={`Suspender ${autor.nome}? A pessoa perde o acesso.`}
                      confirmar="Sim, suspender"
                      onConfirmar={() => agir(id, () => suspender(apiClient, autor.id, true))}
                      disabled={parado}
                      testId="suspender-autor"
                    >
                      Suspender a conta
                    </BotaoComConfirmacao>
                  ) : null}
                  {autor?.suspensa ? <span className="nota">Conta suspensa</span> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </EstadoDaChamada>
    </section>
  );
}
