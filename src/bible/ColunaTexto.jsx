import { useState } from 'react';
import { Link } from 'react-router-dom';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { guardarLetra, lerLetra } from './letraGuardada.js';
import NavegacaoCapitulo from './NavegacaoCapitulo.jsx';
import TamanhoDaLetra from './TamanhoDaLetra.jsx';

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
  onNavegar,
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
              state={estado}
              onRetry={onRetry}
              emptyText="Nenhum versículo encontrado para este capítulo."
            >
              {versiculos.map((versiculo, indice) => (
                <p
                  key={`${versiculo.versiculo}-${indice}`}
                  className="bible-verse"
                  data-testid="versiculo"
                >
                  <span className="bible-verse-number">{versiculo.versiculo}</span>{' '}
                  <span>{versiculo.texto}</span>
                </p>
              ))}
            </EstadoDaChamada>
          </div>
          <NavegacaoCapitulo
            capitulos={capitulos}
            pronta={estadoCapitulos === 'ready'}
            capituloAtual={capitulo}
            onNavegar={onNavegar}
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
