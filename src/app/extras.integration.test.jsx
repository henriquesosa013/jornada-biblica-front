// Fluxos E1 a E3 da u4-extras: AppShell + cartão do versículo e Perfil + ApiClient + API simulada.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server, USER_PROFILE, VERSE_OF_DAY } from '../test/server.js';

const route = () => screen.getByTestId('rota-atual').textContent;
const menu = () => screen.getByRole('navigation', { name: 'Menu principal' });
const rotulos = () =>
  Array.from(menu().querySelectorAll('.navbar-nav a, .navbar-nav button'), (i) => i.textContent);

async function entrar(user) {
  await user.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com');
  await user.type(screen.getByLabelText('Senha'), 'segredo');
  await user.click(screen.getByTestId('enviar'));
  await waitFor(() => expect(route()).toBe('/perfil'));
}

const aceitarLogin = () =>
  server.use(http.post(`${API}/login`, () => HttpResponse.json({ token: 'token-novo' })));

describe('u4-extras de ponta a ponta', () => {
  it('"Perfil" só aparece no menu com sessão, entre Avisos e Sair (AC5.1.2)', async () => {
    const fora = renderApp();
    expect(rotulos()).toEqual(['Bíblia', 'Entrar', 'Criar conta']);
    expect(within(menu()).queryByRole('link', { name: 'Perfil' })).not.toBeInTheDocument();
    fora.unmount();

    const { user } = renderApp({ signedIn: true });
    expect(rotulos()).toEqual([
      'Bíblia',
      'Quiz',
      'Comunidade',
      'Dúvidas',
      'Avisos',
      'Perfil',
      'Sair',
    ]);
    await user.click(screen.getByTestId('menu-perfil'));

    expect(route()).toBe('/perfil');
    expect(screen.getByTestId('menu-perfil')).toHaveAttribute('aria-current', 'page');
    expect(await screen.findByText(USER_PROFILE.email)).toBeInTheDocument();
  });

  it('abrir /perfil sem sessão pede o login e volta ao perfil', async () => {
    aceitarLogin();
    let perfis = 0;
    server.use(
      http.get(`${API}/users/me`, () => {
        perfis += 1;
        return HttpResponse.json(USER_PROFILE);
      }),
    );
    const { user } = renderApp({ route: '/perfil' });
    expect(route()).toBe('/entrar');
    expect(perfis).toBe(0);

    await entrar(user);

    expect(await screen.findByText(USER_PROFILE.email)).toBeInTheDocument();
    expect(perfis).toBe(1);
  });

  it.each([
    ['401', () => new HttpResponse(null, { status: 401 })],
    ['erro no token', () => HttpResponse.json({ mensagem: 'erro no token' }, { status: 400 })],
  ])(
    'token recusado no perfil (%s): vai a Entrar sem erro do perfil e volta depois do login',
    async (_nome, recusa) => {
      aceitarLogin();
      let recusar = true;
      server.use(
        http.get(`${API}/users/me`, () => {
          if (!recusar) return HttpResponse.json(USER_PROFILE);
          recusar = false;
          return recusa();
        }),
      );
      const { user, sessionStore } = renderApp({ route: '/perfil', signedIn: true });

      await waitFor(() => expect(route()).toBe('/entrar'));
      expect(sessionStore.current()).toMatchObject({ reason: 'rejected-token' });
      expect(screen.getByTestId('aviso-da-tela')).toHaveTextContent('Seu acesso expirou.');
      expect(screen.queryByTestId('tela-perfil')).not.toBeInTheDocument();
      expect(screen.queryByTestId('estado-erro')).not.toBeInTheDocument();

      await entrar(user);

      expect(await screen.findByText(USER_PROFILE.email)).toBeInTheDocument();
    },
  );

  it('com o versículo em falha, os botões da página inicial continuam funcionando (AC4.1.2)', async () => {
    let chamadas = 0;
    server.use(
      http.get(`${API}/bible/verseday`, () => {
        chamadas += 1;
        return HttpResponse.error();
      }),
    );
    const { user } = renderApp();
    await waitFor(() => expect(chamadas).toBe(1));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ler a Bíblia' }));

    expect(route()).toBe('/biblia');
    expect(await screen.findByRole('list', { name: 'Livros' })).toBeInTheDocument();
  });

  it('cada visita à página inicial pede outro versículo', async () => {
    let chamadas = 0;
    server.use(
      http.get(`${API}/bible/verseday`, () => {
        chamadas += 1;
        return HttpResponse.json({ ...VERSE_OF_DAY, texto: `Versículo ${chamadas}` });
      }),
    );
    const { user } = renderApp();
    expect(await screen.findByText('Versículo 1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ler a Bíblia' }));
    await screen.findByRole('list', { name: 'Livros' });
    await user.click(screen.getByTestId('menu-marca'));

    expect(await screen.findByText('Versículo 2')).toBeInTheDocument();
    expect(screen.queryByText('Versículo 1')).not.toBeInTheDocument();
  });

  it('os arquivos novos não tocam em sessão, armazenamento ou endereços (NFR5.2, NFR6.1)', () => {
    const fontes = [
      'bible/VersiculoDoDia.jsx',
      'bible/versiculoApi.js',
      'bible/versiculo.css',
      'account/Perfil.jsx',
      'account/perfilApi.js',
      'ranking/Ranking.jsx',
      'ranking/rankingApi.js',
      'ranking/classificacao.js',
      'feed/Feed.jsx',
      'feed/Publicar.jsx',
      'feed/feedApi.js',
      'amigos/Amigos.jsx',
      'amigos/amigosApi.js',
      'batalhas/Batalha.jsx',
      'batalhas/batalhasApi.js',
      'duvidas/duvidasApi.js',
      'avisos/avisosApi.js',
    ];

    for (const nome of fontes) {
      const conteudo = readFileSync(join(process.cwd(), 'src', nome), 'utf8');
      expect(conteudo, nome).not.toMatch(/sessionStore|localStorage|sessionStorage/);
      expect(conteudo, nome).not.toMatch(/https?:\/\/|localhost/);
    }
  });
});
