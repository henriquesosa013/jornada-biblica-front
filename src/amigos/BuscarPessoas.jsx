import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import { useAcao } from '../shared/useAcao.js';
import { buscarPessoas } from './amigosApi.js';

const pontos = (total) => (total === 1 ? '1 ponto' : `${total} pontos`);

/** Busca pelo nome. `situacaoDe(id)`: 'amigo' | 'enviado' | 'recebido' | null. */
export default function BuscarPessoas({ situacaoDe, ocupada, onAdicionar, onAceitar }) {
  const { apiClient } = useServices();
  const busca = useAcao();
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState(null);
  const [achadas, setAchadas] = useState(null);

  async function buscar(event) {
    event.preventDefault();
    if (nome.trim().length < 2) {
      setErro('Digite pelo menos 2 letras do nome.');
      return;
    }
    const result = await busca.executar('buscar', () => buscarPessoas(apiClient, nome.trim()));
    if (result.kind === 'busy') return;
    setAchadas(result.ok ? result.data : null);
  }

  function acao(pessoa) {
    const situacao = situacaoDe(pessoa.id);
    if (situacao === 'amigo') return <span className="nota">Já é seu amigo</span>;
    if (situacao === 'enviado') return <span className="nota">Pedido enviado</span>;
    const aceitar = situacao === 'recebido';
    return (
      <Button
        type="button"
        variant="outline-primary"
        disabled={ocupada}
        aria-label={`${aceitar ? 'Aceitar o pedido de' : 'Adicionar'} ${pessoa.nome}`}
        onClick={() => (aceitar ? onAceitar(pessoa.id) : onAdicionar(pessoa.id))}
        data-testid="adicionar"
      >
        {aceitar ? 'Aceitar pedido' : 'Adicionar'}
      </Button>
    );
  }

  return (
    <div className="bloco">
      <Form noValidate role="search" onSubmit={buscar}>
        <CampoDeFormulario
          label="Procurar pessoas pelo nome"
          name="nome"
          autoComplete="off"
          maxLength={60}
          value={nome}
          onChange={(event) => {
            setNome(event.target.value);
            setErro(null);
          }}
          error={erro}
          testId="campo-busca"
        />
        <Button type="submit" disabled={busca.ocupada !== null} data-testid="buscar">
          {busca.ocupada ? 'Procurando…' : 'Procurar'}
        </Button>
      </Form>
      <div aria-live="polite" className="mt-3">
        {busca.falha ? (
          <AvisoNaTela variant="error">Não foi possível procurar. Tente de novo.</AvisoNaTela>
        ) : null}
        {achadas?.length === 0 ? <p>Ninguém encontrado com esse nome.</p> : null}
        {achadas?.length > 0 ? (
          <ul className="lista-calma" aria-label="Pessoas encontradas">
            {achadas.map((pessoa) => (
              <li key={pessoa.id} className="linha-acao" data-testid="pessoa-encontrada">
                <span className="text-break">
                  <strong>{pessoa.nome}</strong>{' '}
                  <span className="nota">{pontos(pessoa.pontos)}</span>
                </span>
                {acao(pessoa)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
