import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AvisoNaTela from './AvisoNaTela.jsx';
import CampoDeFormulario from './CampoDeFormulario.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import EstadoDaChamada, { ERROR_TEXT, SLOW_TEXT } from './EstadoDaChamada.jsx';

describe('CampoDeFormulario', () => {
  it('exige um texto de rótulo', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<CampoDeFormulario label="" value="" onChange={() => {}} />)).toThrow(
      /rótulo/,
    );
    expect(() => render(<CampoDeFormulario value="" onChange={() => {}} />)).toThrow(/rótulo/);
  });

  it('liga o rótulo ao campo e o erro ao campo, com o erro anunciado', () => {
    render(
      <CampoDeFormulario
        label="E-mail"
        value="x"
        onChange={() => {}}
        error="Informe um e-mail válido."
        testId="campo-email"
      />,
    );

    const field = screen.getByLabelText('E-mail');
    expect(field).toBe(screen.getByTestId('campo-email'));
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('Informe um e-mail válido.');
    expect(field).toHaveAccessibleDescription('Informe um e-mail válido.');
  });

  it('sem erro, o campo não aponta nenhuma descrição de erro', () => {
    render(<CampoDeFormulario label="Nome" value="Ana" onChange={() => {}} />);

    const field = screen.getByLabelText('Nome');
    expect(field).not.toHaveAttribute('aria-describedby');
    expect(field).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('a senha alterna entre oculta e visível pelo botão Mostrar', async () => {
    const user = userEvent.setup();
    render(<CampoDeFormulario label="Senha" type="password" value="abc" onChange={() => {}} />);
    const field = screen.getByLabelText('Senha');
    expect(field).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Mostrar' }));
    expect(field).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Ocultar' }));
    expect(field).toHaveAttribute('type', 'password');
  });
});

describe('AvisoNaTela', () => {
  it('erro e sucesso trazem texto e ícone; informação traz só texto', () => {
    render(
      <>
        <AvisoNaTela variant="error">Deu ruim.</AvisoNaTela>
        <AvisoNaTela variant="success">Deu certo.</AvisoNaTela>
        <AvisoNaTela variant="info">Fique sabendo.</AvisoNaTela>
      </>,
    );

    const error = screen.getByTestId('aviso-error');
    expect(error).toHaveTextContent('✕');
    expect(error).toHaveTextContent('Deu ruim.');
    expect(error).toHaveAttribute('role', 'alert');
    const success = screen.getByTestId('aviso-success');
    expect(success).toHaveTextContent('✓');
    expect(success).toHaveTextContent('Deu certo.');
    const info = screen.getByTestId('aviso-info');
    expect(info).toHaveTextContent('Fique sabendo.');
    expect(info).not.toHaveTextContent(/[✓✕]/);
  });

  it('mostra o conteúdo como texto, sem interpretar HTML', () => {
    render(<AvisoNaTela variant="info">{'<img src=x onerror=alert(1)>'}</AvisoNaTela>);

    expect(screen.getByTestId('aviso-info')).toHaveTextContent('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img')).toBeNull();
  });

  it('recusa uma variante desconhecida', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<AvisoNaTela variant="enfeite">x</AvisoNaTela>)).toThrow(/variante/);
  });
});

describe('EstadoDaChamada', () => {
  it('mostra carregando, demora, vazio e o conteúdo pronto, numa região anunciada', () => {
    const { rerender } = render(<EstadoDaChamada state="loading" />);
    const region = screen.getByTestId('estado-da-chamada');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(within(region).getByTestId('estado-carregando')).toBeInTheDocument();

    rerender(<EstadoDaChamada state="slow" />);
    expect(screen.getByText(SLOW_TEXT)).toBeInTheDocument();

    rerender(<EstadoDaChamada state="empty" emptyText="Nenhum versículo encontrado." />);
    expect(screen.getByText('Nenhum versículo encontrado.')).toBeInTheDocument();

    rerender(
      <EstadoDaChamada state="ready">
        <p>Conteúdo pronto</p>
      </EstadoDaChamada>,
    );
    expect(screen.getByText('Conteúdo pronto')).toBeInTheDocument();
    expect(screen.getByTestId('estado-da-chamada')).toBeEmptyDOMElement();
  });

  it('no erro mostra a mensagem e "Tentar de novo" repete a chamada', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <EstadoDaChamada state="error" onRetry={onRetry}>
        <p>Conteúdo que não deve aparecer</p>
      </EstadoDaChamada>,
    );

    expect(screen.getByText(ERROR_TEXT)).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo que não deve aparecer')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorBoundary', () => {
  function Bomba() {
    throw new Error('quebrou de propósito');
  }

  it('mostra a mensagem e o link para o início, e mantém o menu funcionando', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    const onMenu = vi.fn();
    render(
      <MemoryRouter>
        <button type="button" onClick={onMenu}>
          Menu
        </button>
        <ErrorBoundary>
          <Bomba />
        </ErrorBoundary>
      </MemoryRouter>,
    );

    expect(screen.getByText('Algo deu errado nesta área.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar à página inicial' })).toHaveAttribute(
      'href',
      '/',
    );
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(onMenu).toHaveBeenCalledTimes(1);
    // O erro não é engolido em silêncio: fica registrado no console.
    expect(
      error.mock.calls.some((call) => String(call[0]).includes('Erro inesperado em uma área')),
    ).toBe(true);
  });
});

describe('esboço enquanto carrega', () => {
  it('aparece na espera, escondido do leitor de tela, e sai quando o conteúdo ou o erro chega', () => {
    const { rerender } = render(<EstadoDaChamada state="pendente" esboco="texto" />);
    expect(screen.getByTestId('esboco')).toHaveAttribute('aria-hidden', 'true');
    rerender(<EstadoDaChamada state="loading" esboco="texto" />);
    expect(screen.getByTestId('esboco')).toBeInTheDocument();
    expect(screen.getByTestId('estado-carregando')).toHaveTextContent('Carregando…');
    rerender(<EstadoDaChamada state="error" esboco="texto" />);
    expect(screen.queryByTestId('esboco')).not.toBeInTheDocument();
    rerender(
      <EstadoDaChamada state="ready" esboco="texto">
        <p>Conteúdo pronto</p>
      </EstadoDaChamada>,
    );
    expect(screen.queryByTestId('esboco')).not.toBeInTheDocument();
    expect(screen.getByText('Conteúdo pronto')).toBeInTheDocument();
  });

  it('sem `esboco`, a espera continua como antes', () => {
    render(<EstadoDaChamada state="loading" />);
    expect(screen.queryByTestId('esboco')).not.toBeInTheDocument();
  });
});
