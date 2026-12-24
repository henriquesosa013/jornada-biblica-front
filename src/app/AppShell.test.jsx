import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';

const route = () => screen.getByTestId('rota-atual').textContent;

describe('AppShell: menu', () => {
  it('sem sessão mostra Bíblia, Entrar e Criar conta', () => {
    renderApp();

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const labels = within(menu)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(labels).toEqual(['Jornada Bíblica', 'Bíblia', 'Entrar', 'Criar conta']);
    expect(within(menu).queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument();
  });

  it('com sessão mostra Bíblia, Quiz, Comunidade, Dúvidas, Avisos, Perfil e Sair', () => {
    renderApp({ signedIn: true });

    const menu = screen.getByRole('navigation', { name: 'Menu principal' });
    const labels = within(menu)
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(labels).toEqual([
      'Jornada Bíblica',
      'Bíblia',
      'Quiz',
      'Comunidade',
      'Dúvidas',
      'Avisos',
      'Perfil',
    ]);
    expect(within(menu).getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it('marca o item da página atual e o nome do site leva à página inicial', async () => {
    const { user } = renderApp({ route: '/biblia' });

    expect(screen.getByTestId('menu-biblia')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('menu-entrar')).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('heading', { name: 'Bíblia', level: 1 })).toBeInTheDocument();
    expect(screen.getByTestId('tela-biblia')).toBeInTheDocument();

    await user.click(screen.getByTestId('menu-marca'));

    expect(route()).toBe('/');
    expect(screen.getByRole('heading', { name: 'Jornada Bíblica', level: 1 })).toBeInTheDocument();
  });

  it('"Pular para o conteúdo" é o primeiro item focável e leva o foco ao conteúdo', async () => {
    const { user } = renderApp();

    await user.tab();
    const skip = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(skip).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(document.getElementById('conteudo')).toHaveFocus();
  });
});

describe('AppShell: rota com curinga (routePath)', () => {
  it('a Bíblia abre em subcaminhos e o item de menu continua como página atual', async () => {
    renderApp({ route: '/biblia/G%C3%AAnesis/1' });

    expect(screen.getByTestId('tela-biblia')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bíblia', level: 1 })).toBeInTheDocument();
    expect(screen.getByTestId('menu-biblia')).toHaveAttribute('aria-current', 'page');
    expect(route()).toBe('/biblia/G%C3%AAnesis/1');
    // Deixa as chamadas da Bíblia terminarem antes de o teste acabar.
    expect(
      await screen.findByText('No princípio Deus criou os céus e a terra.'),
    ).toBeInTheDocument();
  });

  it('um subcaminho com mais trechos do que a Bíblia entende não leva à página inicial', async () => {
    renderApp({ route: '/biblia/a/b/c/d' });

    expect(screen.getByTestId('tela-biblia')).toBeInTheDocument();
    expect(route()).toBe('/biblia/a/b/c/d');
    expect(await screen.findByRole('list', { name: 'Livros' })).toBeInTheDocument();
  });

  it('uma área sem routePath mantém a rota de sempre e não aceita subcaminhos', async () => {
    const aberta = renderApp({ route: '/quiz', signedIn: true });
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();
    // Deixa a rodada carregar antes de desmontar.
    expect(await screen.findByTestId('quiz-pergunta')).toBeInTheDocument();
    aberta.unmount();

    renderApp({ route: '/quiz/extra', signedIn: true });
    expect(route()).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
  });
});

describe('AppShell: página inicial e guarda', () => {
  it('a página inicial muda conforme haja sessão', () => {
    const fora = renderApp();
    expect(screen.getByText('Leia a Bíblia e teste o que você sabe.')).toBeInTheDocument();
    expect(screen.getByTestId('inicio-principal')).toHaveTextContent('Começar agora');
    expect(screen.getByTestId('inicio-principal')).toHaveAttribute('href', '/criar-conta');
    expect(screen.getByTestId('inicio-secundario')).toHaveTextContent('Ler a Bíblia');
    expect(screen.getByTestId('inicio-espaco-versiculo')).toBeInTheDocument();
    fora.unmount();

    renderApp({ signedIn: true });
    expect(screen.getByTestId('inicio-principal')).toHaveTextContent('Jogar o quiz');
    expect(screen.getByTestId('inicio-principal')).toHaveAttribute('href', '/quiz');
  });

  it('rota protegida sem sessão leva a Entrar, sem aviso de expiração, e guarda a rota', () => {
    const { returnTo } = renderApp({ route: '/quiz' });

    expect(route()).toBe('/entrar');
    expect(screen.getByRole('heading', { name: 'Entrar', level: 1 })).toBeInTheDocument();
    expect(screen.queryByTestId('aviso-da-tela')).not.toBeInTheDocument();
    expect(returnTo.peek()).toBe('/quiz');
  });

  it('"Sair" encerra a sessão, volta à página inicial e "voltar" não reabre o quiz', async () => {
    const { user, sessionStore } = renderApp({
      entries: ['/quiz', '/biblia', '/quiz'],
      signedIn: true,
    });
    expect(screen.getByTestId('tela-quiz')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(sessionStore.current()).toMatchObject({ status: 'signed-out', reason: 'logout' });
    expect(route()).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
    expect(screen.queryByTestId('aviso-da-tela')).not.toBeInTheDocument();

    // A entrada do quiz foi substituída pela página inicial; "voltar" cai na Bíblia.
    await user.click(screen.getByTestId('voltar'));
    expect(route()).toBe('/biblia');
    // Mais um "voltar" chega à primeira entrada (o quiz): a guarda manda a Entrar.
    await user.click(screen.getByTestId('voltar'));
    expect(screen.queryByTestId('tela-quiz')).not.toBeInTheDocument();
    expect(route()).toBe('/entrar');
  });

  it('uma rota desconhecida leva à página inicial', () => {
    renderApp({ route: '/nao-existe' });

    expect(route()).toBe('/');
    expect(screen.getByTestId('tela-inicio')).toBeInTheDocument();
  });
});
