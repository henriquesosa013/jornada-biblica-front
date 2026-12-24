import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import NavegacaoCapitulo from './NavegacaoCapitulo.jsx';

function renderNav(extra = {}) {
  const props = {
    capitulos: [1, 2, 3],
    pronta: true,
    capituloAtual: 2,
    onNavegar: vi.fn(),
    ...extra,
  };
  render(<NavegacaoCapitulo {...props} />);
  return props;
}

const anterior = () => screen.getByRole('button', { name: 'Capítulo anterior' });
const proximo = () => screen.getByRole('button', { name: 'Próximo capítulo' });

describe('NavegacaoCapitulo', () => {
  it('no meio da lista os dois botões ficam ativos', () => {
    renderNav();

    expect(anterior()).toBeEnabled();
    expect(proximo()).toBeEnabled();
  });

  it('"Capítulo anterior" fica desativado no primeiro e "Próximo capítulo" no último', () => {
    const { unmount } = render(
      <NavegacaoCapitulo capitulos={[1, 2, 3]} pronta capituloAtual={1} onNavegar={vi.fn()} />,
    );
    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeEnabled();
    unmount();

    renderNav({ capituloAtual: 3 });
    expect(anterior()).toBeEnabled();
    expect(proximo()).toBeDisabled();
  });

  it('os dois ficam desativados com um só capítulo', () => {
    renderNav({ capitulos: [7], capituloAtual: 7 });

    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeDisabled();
  });

  it('os dois ficam desativados com a lista não pronta ou com capítulo fora da lista', () => {
    const { unmount } = render(
      <NavegacaoCapitulo capitulos={[]} pronta={false} capituloAtual={2} onNavegar={vi.fn()} />,
    );
    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeDisabled();
    unmount();

    renderNav({ capituloAtual: 50 });
    expect(anterior()).toBeDisabled();
    expect(proximo()).toBeDisabled();
  });

  it('o clique leva ao capítulo vizinho da lista, mesmo com lacuna', async () => {
    const user = userEvent.setup();
    const props = renderNav({ capitulos: [1, 2, 5, 9], capituloAtual: 5 });

    await user.click(proximo());
    await user.click(anterior());

    expect(props.onNavegar).toHaveBeenNthCalledWith(1, 9);
    expect(props.onNavegar).toHaveBeenNthCalledWith(2, 2);
  });
});
