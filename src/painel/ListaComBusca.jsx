import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';

/** Campo de busca, lista e páginas: o mesmo desenho em Pessoas e Perguntas. */
export default function ListaComBusca({ label, lista, onFiltrar, vazio, children, extra }) {
  const { estado, dados, tentarDeNovo } = lista;
  const [busca, setBusca] = useState('');

  function buscar(event) {
    event.preventDefault();
    onFiltrar({ busca: busca.trim(), pagina: 1 });
  }

  return (
    <>
      <Form role="search" noValidate onSubmit={buscar}>
        <CampoDeFormulario
          label={label}
          name="busca"
          autoComplete="off"
          maxLength={100}
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          testId="campo-busca"
        />
        <div className="acoes mb-3">
          <Button type="submit" variant="outline-primary" data-testid="buscar">
            Procurar
          </Button>
          {extra}
        </div>
      </Form>
      <EstadoDaChamada esboco="lista" state={estado} onRetry={tentarDeNovo}>
        {dados ? (
          <>
            <p className="nota" role="status">
              {dados.total === 0 ? vazio : `${dados.total} no total`}
            </p>
            <ul className="lista-calma">{dados.itens.map(children)}</ul>
            {dados.paginas > 1 ? (
              <nav className="acoes" aria-label="Páginas">
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={dados.pagina <= 1}
                  onClick={() => onFiltrar({ pagina: dados.pagina - 1 })}
                >
                  Anterior
                </Button>
                <span>
                  Página {dados.pagina} de {dados.paginas}
                </span>
                <Button
                  type="button"
                  variant="outline-secondary"
                  disabled={dados.pagina >= dados.paginas}
                  onClick={() => onFiltrar({ pagina: dados.pagina + 1 })}
                  data-testid="proxima-pagina"
                >
                  Próxima
                </Button>
              </nav>
            ) : null}
          </>
        ) : null}
      </EstadoDaChamada>
    </>
  );
}
