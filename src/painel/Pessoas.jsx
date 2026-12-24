import { useCallback, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { quando } from '../shared/datas.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import ListaComBusca from './ListaComBusca.jsx';
import { carregarPessoas, suspender } from './painelApi.js';

/** Contas do site: procurar, suspender e liberar. Dar a permissão de administrar é só no banco. */
export default function Pessoas() {
  const { apiClient } = useServices();
  const [filtros, setFiltros] = useState({ busca: '', pagina: 1, suspensas: 'nao' });
  const carregar = useCallback(
    (opcoes) => carregarPessoas(apiClient, { ...filtros, ...opcoes }),
    [apiClient, filtros],
  );
  const lista = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  const tituloRef = useRef(null);
  const filtrar = (novos) => setFiltros((atuais) => ({ ...atuais, ...novos }));
  const soSuspensas = filtros.suspensas === 'sim';

  async function mudar(id, suspensa) {
    const result = await executar(id, () => suspender(apiClient, id, suspensa));
    if (!result.ok) return;
    tituloRef.current?.focus();
    await lista.recarregar();
  }

  function acao({ id, nome, admin, suspensa }) {
    if (admin) return <span className="nota">Administra o site</span>;
    if (suspensa) {
      return (
        <Button
          type="button"
          variant="outline-primary"
          disabled={ocupada !== null}
          aria-label={`Liberar a conta de ${nome}`}
          onClick={() => mudar(id, false)}
          data-testid="liberar"
        >
          Liberar conta
        </Button>
      );
    }
    return (
      <BotaoComConfirmacao
        rotulo={`Suspender a conta de ${nome}`}
        pergunta="Suspender? A pessoa perde o acesso."
        confirmar="Sim, suspender"
        onConfirmar={() => mudar(id, true)}
        disabled={ocupada !== null}
        testId="suspender"
      >
        Suspender
      </BotaoComConfirmacao>
    );
  }

  return (
    <section className="bloco">
      <h2 tabIndex={-1} ref={tituloRef}>
        Pessoas
      </h2>
      {falha ? <AvisoNaTela variant="error">Não deu certo. Tente de novo.</AvisoNaTela> : null}
      <ListaComBusca
        label="Nome ou e-mail"
        lista={lista}
        onFiltrar={filtrar}
        vazio="Ninguém encontrado."
        extra={
          <Button
            type="button"
            variant="outline-secondary"
            aria-pressed={soSuspensas}
            onClick={() => filtrar({ suspensas: soSuspensas ? 'nao' : 'sim', pagina: 1 })}
            data-testid="so-suspensas"
          >
            {soSuspensas ? 'Mostrar todas' : 'Só suspensas'}
          </Button>
        }
      >
        {(pessoa) => (
          <li key={pessoa.id} className="linha-acao" data-testid="pessoa">
            <span className="text-break">
              <strong>{pessoa.nome}</strong>
              {pessoa.suspensa ? ' (suspensa)' : null}
              <br />
              <span className="nota">
                {pessoa.email}
                <br />
                {pessoa.pontos === 1 ? '1 ponto' : `${pessoa.pontos} pontos`}. Entrou{' '}
                {quando(pessoa.desde)}
              </span>
            </span>
            {acao(pessoa)}
          </li>
        )}
      </ListaComBusca>
    </section>
  );
}
