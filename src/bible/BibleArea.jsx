import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import { carregarCapitulos, carregarLivros, carregarVersiculos } from './bibleApi.js';
import './bible.css';
import ColunaCapitulos from './ColunaCapitulos.jsx';
import ColunaLivros from './ColunaLivros.jsx';
import ColunaTexto from './ColunaTexto.jsx';
import { guardarLeitura } from './leituraGuardada.js';
import { lerLocalizacaoBiblia, linkBiblia, restanteDoCaminho } from './localizacao.js';
import { lerProgresso, marcarCapitulo } from './progressoDeLeitura.js';
import useApiList from './useApiList.js';

const NENHUM = [];

// Mesma faixa do bible.css: abaixo dela aparece um passo de cada vez.
const EM_PASSOS = '(max-width: 61.99em)';

function passoAtual(livro, capitulo) {
  if (livro === null) return 'livros';
  return capitulo === null ? 'capitulos' : 'texto';
}

/**
 * Área Bíblia (T5): leitura sem login em três colunas. O livro e o capítulo abertos vêm do
 * endereço (`/biblia/<livro>/<capítulo>`); a tela não guarda a escolha à parte (Q1). Cada coluna
 * tem a sua chamada e o seu estado, para que uma falha não apague as outras.
 */
export default function BibleArea() {
  const { apiClient } = useServices();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const { livro, capitulo } = lerLocalizacaoBiblia(restanteDoCaminho(pathname));

  // Chaves em texto: Livros carrega uma vez; Capítulos depende do livro; Texto, do livro e do
  // capítulo. Trocar só o capítulo não recarrega as outras duas colunas.
  const livros = useApiList('livros', (opcoes) => carregarLivros(apiClient, opcoes));
  const capitulos = useApiList(livro, (opcoes) => carregarCapitulos(apiClient, livro, opcoes));
  const versiculos = useApiList(
    livro !== null && capitulo !== null ? `${livro}|${capitulo}` : null,
    (opcoes) => carregarVersiculos(apiClient, livro, capitulo, opcoes),
  );

  // Só um capítulo que abriu de verdade vira o "Continuar lendo" da página inicial.
  const abriu = versiculos.estado === 'ready';
  useEffect(() => {
    if (abriu) guardarLeitura({ livro, capitulo });
  }, [abriu, livro, capitulo]);

  // `#v5`, dos links de "Meus versículos": mostra o versículo no meio da tela.
  useEffect(() => {
    if (abriu && hash)
      document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'center' });
  }, [abriu, hash]);

  const [progresso, setProgresso] = useState(lerProgresso);
  const lidos = progresso.livros[livro]?.lidos ?? NENHUM;

  function marcarLido(lido) {
    const alvo = { livro, capitulo, total: capitulos.dados.length };
    const { progresso: novo, salvou } = marcarCapitulo(alvo, lido);
    setProgresso(novo);
    return salvou;
  }

  // Foco no cabeçalho do texto só quando a troca veio dos botões "anterior" e "próximo"
  // (NFR4.2): escolher pela grade ou pela lista não tira a pessoa de onde ela está.
  const livrosRef = useRef(null);
  const capitulosRef = useRef(null);
  const tituloRef = useRef(null);
  const focoPendente = useRef(false);
  useEffect(() => {
    if (focoPendente.current && tituloRef.current) {
      tituloRef.current.focus();
      focoPendente.current = false;
    }
  }, [livro, capitulo]);

  // Em tela estreita, trocar de passo esconde o que foi tocado: a página volta ao topo e o foco
  // vai para o título do passo novo. Ao abrir a tela, nada muda de lugar.
  const passo = passoAtual(livro, capitulo);
  const passoAnterior = useRef(passo);
  useEffect(() => {
    if (passoAnterior.current === passo) return;
    passoAnterior.current = passo;
    if (!window.matchMedia?.(EM_PASSOS).matches) return;
    const titulos = { livros: livrosRef, capitulos: capitulosRef, texto: tituloRef };
    titulos[passo].current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [passo]);

  function escolherLivro(nome) {
    navigate(linkBiblia(nome));
  }

  function escolherCapitulo(numero) {
    navigate(linkBiblia(livro, numero));
  }

  function irParaVizinho(numero) {
    focoPendente.current = true;
    navigate(linkBiblia(livro, numero));
  }

  // A API manda os livros na ordem da Bíblia.
  const posicao = livros.dados.indexOf(livro);
  const proximoLivro = posicao === -1 ? null : (livros.dados[posicao + 1] ?? null);

  function irParaProximoLivro() {
    focoPendente.current = true;
    navigate(linkBiblia(proximoLivro, 1));
  }

  return (
    <section aria-labelledby="titulo-biblia" data-testid="tela-biblia">
      <div className="bible-topo">
        <h1 id="titulo-biblia">Bíblia</h1>
        <Link to="/meus-versiculos" className="link-toque" data-testid="meus-versiculos">
          Meus versículos
        </Link>
      </div>
      <div className="bible-grid" data-passo={passo}>
        <ColunaLivros
          estado={livros.estado}
          livros={livros.dados}
          livroAtual={livro}
          progresso={progresso.livros}
          onEscolher={escolherLivro}
          onRetry={livros.tentarDeNovo}
          tituloRef={livrosRef}
        />
        <ColunaCapitulos
          livro={livro}
          estado={capitulos.estado}
          capitulos={capitulos.dados}
          capituloAtual={capitulo}
          lidos={lidos}
          onEscolher={escolherCapitulo}
          onRetry={capitulos.tentarDeNovo}
          voltarPara={livro === null ? undefined : '/biblia'}
          tituloRef={capitulosRef}
        />
        <ColunaTexto
          livro={livro}
          capitulo={capitulo}
          estado={versiculos.estado}
          versiculos={versiculos.dados}
          onRetry={versiculos.tentarDeNovo}
          capitulos={capitulos.dados}
          estadoCapitulos={capitulos.estado}
          lidos={lidos}
          onMarcarLido={marcarLido}
          onNavegar={irParaVizinho}
          proximoLivro={proximoLivro}
          onProximoLivro={irParaProximoLivro}
          voltarPara={livro === null ? undefined : linkBiblia(livro)}
          tituloRef={tituloRef}
        />
      </div>
    </section>
  );
}
