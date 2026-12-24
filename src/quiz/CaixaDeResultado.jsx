// Cada variante tem cor, ícone e texto: o resultado nunca depende só da cor (NFR4.3).
const ICONES = { acertou: '✓', errou: '✕', 'ja-respondida': 'ℹ' };

function textoDe(variante, textoDaCerta) {
  if (variante === 'acertou') return 'Certo!';
  if (variante === 'ja-respondida') return 'Essa pergunta já tinha sido respondida.';
  return textoDaCerta === null ? 'Errado.' : `Errado. A resposta certa é: ${textoDaCerta}.`;
}

/**
 * Retorno de uma resposta. É uma região de status que recebe o foco por programa, fora da ordem de
 * Tab; o botão de ação é o próximo item (interaction-spec).
 *
 * @param {object} props
 * @param {'acertou' | 'errou' | 'ja-respondida'} props.variante
 * @param {string | null} [props.textoDaCerta] texto da alternativa certa, quando a API a informou
 * @param {import('react').Ref<HTMLDivElement>} [props.caixaRef]
 */
export default function CaixaDeResultado({ variante, textoDaCerta = null, caixaRef }) {
  return (
    <div
      ref={caixaRef}
      className={`surge quiz-caixa quiz-caixa-${variante}`}
      role="status"
      aria-live="polite"
      tabIndex={-1}
      data-testid="quiz-caixa"
    >
      <span aria-hidden="true" className="me-2 fw-bold">
        {ICONES[variante]}
      </span>
      <span>{textoDe(variante, textoDaCerta)}</span>
    </div>
  );
}
