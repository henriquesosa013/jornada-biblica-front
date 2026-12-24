import { useCallback, useRef, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import BotaoComConfirmacao from '../shared/ui/BotaoComConfirmacao.jsx';
import { useAcao } from '../shared/useAcao.js';
import { useCarregar } from '../shared/useCarregar.js';
import FormularioDePergunta from './FormularioDePergunta.jsx';
import ListaComBusca from './ListaComBusca.jsx';
import { apagarPergunta, carregarPerguntas } from './painelApi.js';

/** Perguntas do quiz: criar, corrigir e apagar. */
export default function Perguntas() {
  const { apiClient } = useServices();
  const [filtros, setFiltros] = useState({ busca: '', pagina: 1 });
  const carregar = useCallback(
    (opcoes) => carregarPerguntas(apiClient, { ...filtros, ...opcoes }),
    [apiClient, filtros],
  );
  const lista = useCarregar(carregar);
  const { ocupada, falha, executar } = useAcao();
  const [editando, setEditando] = useState(null); // 'nova' | id
  const [salva, setSalva] = useState(false);
  const tituloRef = useRef(null);

  function abrir(qual) {
    setSalva(false);
    setEditando(qual);
  }

  function fechar() {
    tituloRef.current?.focus();
    setEditando(null);
  }

  async function aoSalvar() {
    fechar();
    setSalva(true);
    await lista.recarregar();
  }

  async function apagar(id) {
    const result = await executar(id, () => apagarPergunta(apiClient, id));
    if (!result.ok) return;
    tituloRef.current?.focus();
    await lista.recarregar();
  }

  return (
    <section className="bloco">
      <h2 tabIndex={-1} ref={tituloRef}>
        Perguntas do quiz
      </h2>
      {salva ? <AvisoNaTela variant="success">Pergunta salva.</AvisoNaTela> : null}
      {falha ? <AvisoNaTela variant="error">Não deu certo. Tente de novo.</AvisoNaTela> : null}
      {editando === 'nova' ? (
        <div className="bloco">
          <h3>Nova pergunta</h3>
          <FormularioDePergunta onSalva={aoSalvar} onCancelar={fechar} />
        </div>
      ) : (
        <Button
          type="button"
          className="mb-4"
          onClick={() => abrir('nova')}
          data-testid="nova-pergunta"
        >
          Nova pergunta
        </Button>
      )}
      <ListaComBusca
        label="Procurar na pergunta, nas alternativas ou no livro"
        lista={lista}
        onFiltrar={(novos) => setFiltros((atuais) => ({ ...atuais, ...novos }))}
        vazio="Nenhuma pergunta encontrada."
      >
        {(pergunta) => (
          <li key={pergunta.id} data-testid="pergunta">
            {editando === pergunta.id ? (
              <FormularioDePergunta pergunta={pergunta} onSalva={aoSalvar} onCancelar={fechar} />
            ) : (
              <>
                <h3 className="text-break">{pergunta.question}</h3>
                <p>Certa: {pergunta.answers[pergunta.correctAnswer]}</p>
                <p className="nota">
                  {pergunta.book} {pergunta.chapter}:{pergunta.verseStart}
                </p>
                <div className="acoes">
                  <Button
                    type="button"
                    variant="outline-primary"
                    aria-label={`Corrigir: ${pergunta.question}`}
                    onClick={() => abrir(pergunta.id)}
                    data-testid="corrigir"
                  >
                    Corrigir
                  </Button>
                  <BotaoComConfirmacao
                    rotulo={`Apagar: ${pergunta.question}`}
                    pergunta="Apagar esta pergunta?"
                    confirmar="Sim, apagar"
                    onConfirmar={() => apagar(pergunta.id)}
                    disabled={ocupada !== null}
                    testId="apagar-pergunta"
                  >
                    Apagar
                  </BotaoComConfirmacao>
                </div>
              </>
            )}
          </li>
        )}
      </ListaComBusca>
    </section>
  );
}
