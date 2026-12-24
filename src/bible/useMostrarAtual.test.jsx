import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import useMostrarAtual from './useMostrarAtual.js';

function Coluna({ pronta = true, atual }) {
  const ref = useMostrarAtual(pronta, atual);
  return (
    <div ref={ref} data-testid="coluna">
      {atual ? <button aria-current="true">{atual}</button> : null}
    </div>
  );
}

// O jsdom não calcula posições: a coluna mostra 200 px e o item fica no topo informado.
function medidas(topoDoItem) {
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(40);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function medir() {
    return { top: this.tagName === 'BUTTON' ? topoDoItem : 0 };
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useMostrarAtual', () => {
  it('rola a coluna até o item que está fora de vista', () => {
    medidas(900);
    render(<Coluna atual="Salmos" />);
    expect(screen.getByTestId('coluna').scrollTop).toBe(800);
  });

  it('não mexe quando o item já está à vista', () => {
    medidas(120);
    render(<Coluna atual="Gênesis" />);
    expect(screen.getByTestId('coluna').scrollTop).toBe(0);
  });

  it('não faz nada sem item escolhido ou com a lista ainda carregando', () => {
    medidas(900);
    const { rerender } = render(<Coluna />);
    rerender(<Coluna pronta={false} atual="Salmos" />);
    expect(screen.getByTestId('coluna').scrollTop).toBe(0);
  });
});
