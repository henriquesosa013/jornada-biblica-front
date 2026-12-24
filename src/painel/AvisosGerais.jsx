import { useCallback, useRef } from 'react';
import { apagarAviso, avisarTodos, carregarAvisos } from '../avisos/avisosApi.js';
import { quando } from '../shared/datas.js';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import FormularioDeTexto from '../shared/ui/FormularioDeTexto.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';

const CAMPOS = [
  { nome: 'titulo', label: 'Título', erro: 'Escreva o título.', maxLength: 120 },
  { nome: 'texto', label: 'Aviso', erro: 'Escreva o aviso.', rows: 3, maxLength: 2000 },
];

/** Avisos que vão para todos: escrever e apagar. */
export default function AvisosGerais() {
  const { apiClient } = useServices();
  const carregar = useCallback((opcoes) => carregarAvisos(apiClient, opcoes), [apiClient]);
  const { estado, dados, tentarDeNovo, recarregar } = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  const tituloRef = useRef(null);
  const gerais = dados?.filter((aviso) => aviso.tipo === 'geral') ?? [];

  async function publicar(valores) {
    const result = await avisarTodos(apiClient, valores);
    if (result.ok) await recarregar();
    return result;
  }

  async function apagar(id) {
    const result = await executar(id, () => apagarAviso(apiClient, id));
    if (!result.ok) return;
    tituloRef.current?.focus();
    await recarregar();
  }

  return (
    <>
      <section className="bloco">
        <h2>Escrever para todos</h2>
        <FormularioDeTexto
          campos={CAMPOS}
          botao="Enviar aviso"
          enviando="Enviando…"
          sucesso="Aviso enviado para todos."
          onEnviar={publicar}
          testId="form-aviso"
        />
      </section>
      <section className="bloco">
        <h2 tabIndex={-1} ref={tituloRef}>
          Avisos enviados
        </h2>
        {falha ? (
          <AvisoNaTela variant="error">Não foi possível apagar. Tente de novo.</AvisoNaTela>
        ) : null}
        <EstadoDaChamada esboco="texto" state={estado} onRetry={tentarDeNovo}>
          {gerais.length === 0 ? <p>Nenhum aviso recente.</p> : null}
          <ul className="lista-calma">
            {gerais.map((aviso) => (
              <li key={aviso.id} data-testid="aviso-geral">
                <h3 className="text-break">{aviso.titulo}</h3>
                <p className="texto-livre">{aviso.texto}</p>
                <p className="nota">{quando(aviso.data)}</p>
                <BotaoComConfirmacao
                  rotulo={`Apagar o aviso ${aviso.titulo}`}
                  pergunta="Apagar para todos?"
                  confirmar="Sim, apagar"
                  onConfirmar={() => apagar(aviso.id)}
                  disabled={ocupada !== null}
                  testId="apagar-aviso"
                >
                  Apagar
                </BotaoComConfirmacao>
              </li>
            ))}
          </ul>
        </EstadoDaChamada>
      </section>
    </>
  );
}
