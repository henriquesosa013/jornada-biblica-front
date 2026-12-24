const ORDEM = [1, 0, 2]; // segundo, primeiro, terceiro: o mais alto no meio

/**
 * Os três primeiros lugares, em destaque. Só com três pessoas que já pontuaram. É um desenho da
 * tabela logo abaixo, que tem todos os dados: o leitor de tela lê só a tabela.
 */
export default function Podio({ pessoas }) {
  const tres = pessoas.slice(0, 3);
  if (tres.length < 3 || tres.some(({ pontos }) => pontos === 0)) return null;
  return (
    <div className="podio" aria-hidden="true" data-testid="podio">
      {ORDEM.map((i) => {
        const { id, nome, pontos, posicao, voce } = tres[i];
        return (
          <div key={id} className={`podio-lugar podio-${posicao}${voce ? ' podio-voce' : ''}`}>
            <strong className="podio-nome">{voce ? 'Você' : nome}</strong>
            <span>{pontos === 1 ? '1 ponto' : `${pontos} pontos`}</span>
            <span className="podio-degrau">{posicao}º</span>
          </div>
        );
      })}
    </div>
  );
}
