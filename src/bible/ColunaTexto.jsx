import { useState } from 'react';
import { Link } from 'react-router-dom';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import CapituloLido from './CapituloLido.jsx';
import { guardarLetra, lerLetra } from './letraGuardada.js';
import NavegacaoCapitulo from './NavegacaoCapitulo.jsx';
import TamanhoDaLetra from './TamanhoDaLetra.jsx';
import Versiculos from './Versiculos.jsx';

/**
 * Coluna Texto: cabeçalho "<livro> <n>", versículos e navegação de capítulo. Com capítulo no
 * endereço, o cabeçalho e o rodapé ficam sempre visíveis; só a área dos versículos muda entre
 * carregando, demora, erro, vazio e texto (B4). O texto do versículo entra como texto simples e
 * sem alteração (NFR5.6, AC2.1.3).
 */
export default function ColunaTexto({
  livro,
  capitulo,
  estado,
  versiculos,
  onRetry,
  capitulos,
  estadoCapitulos,
  lidos = [],
  onMarcarLido,
  onNavegar,
  proximoLivro,
  onProximoLivro,
  voltarPara,
  tituloRef,
}) {
  const temCapitulo = livro !== null && capitulo !== null;
  const [letra, setLetra] = useState(lerLetra);

  function mudarLetra(nova) {
    setLetra(nova);
    guardarLetra(nova);
  }

  return (
    <section
      aria-labelledby="coluna-texto-titulo"
      className="bible-column bible-column-texto"
      data-testid="coluna-texto"
    >
      <h2 id="coluna-texto-titulo" className="visually-hidden">
        Texto do capítulo
      </h2>
      {voltarPara ? (
        <Link
          to={voltarPara}
          className="bible-voltar bible-so-em-passos"
          data-testid="voltar-capitulos"
        >
          ‹ Trocar de capítulo
        </Link>
      ) : null}
      {temCapitulo ? (
        <>
          <div className="bible-abertura">
            <h3
              ref={tituloRef}
              tabIndex={-1}
              className="bible-heading"
              data-testid="titulo-texto"
            >{`${livro} ${capitulo}`}</h3>
            <TamanhoDaLetra tamanho={letra} onMudar={mudarLetra} />
          </div>
          <div className="bible-verses" data-letra={letra} data-testid="versiculos">
            <EstadoDaChamada
              esboco="texto"
              state={estado}
              onRetry={onRetry}
              emptyText="Nenhum versículo encontrado para este capítulo."
            >
              <Versiculos
                key={`${livro}|${capitulo}`}
                livro={livro}
                capitulo={capitulo}
                versiculos={versiculos}
              />
            </EstadoDaChamada>
          </div>
          {estado === 'ready' && estadoCapitulos === 'ready' && capitulos.includes(capitulo) ? (
            <CapituloLido
              key={`lido-${livro}|${capitulo}`}
              livro={livro}
              lido={lidos.includes(capitulo)}
              lidos={lidos.length}
              total={capitulos.length}
              onMarcar={onMarcarLido}
            />
          ) : null}
          <NavegacaoCapitulo
            capitulos={capitulos}
            pronta={estadoCapitulos === 'ready'}
            capituloAtual={capitulo}
            onNavegar={onNavegar}
            proximoLivro={proximoLivro}
            onProximoLivro={onProximoLivro}
          />
        </>
      ) : (
        <p className="text-body-secondary mb-0" data-testid="texto-sem-capitulo">
          Escolha um capítulo.
        </p>
      )}
    </section>
  );
}
