import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { guardarLeitura } from '../bible/leituraGuardada.js';
import { minhaSituacao } from '../ranking/classificacao.js';
import { renderApp } from '../test/renderApp.jsx';
import { API, RANKING, server, USER_PROFILE } from '../test/server.js';

const rota = () => decodeURIComponent(screen.getByTestId('rota-atual').textContent);
const recado = () => screen.findByTestId('progresso-recado');
const perfil = (campos) =>
  server.use(http.get(`${API}/users/me`, () => HttpResponse.json({ ...USER_PROFILE, ...campos })));
const ranking = (corpo) => server.use(http.get(`${API}/ranking`, () => HttpResponse.json(corpo)));

describe('abertura', () => {
  // O jsdom não calcula o que está por cima do quê; a regra fica travada no CSS.
  it('a cena nunca cobre os botões', () => {
    const css = readFileSync(resolve('src/home/home.css'), 'utf8');
    expect(css).toMatch(/\n\.cena \{[^}]*pointer-events: none;/);
    expect(css).toMatch(/\n\.abertura-texto \{[^}]*z-index: 1;/);
  });
});

describe('página inicial sem login', () => {
  it('mostra por onde começar e como funciona, e não pede nada de quem entrou', async () => {
    let pedidos = 0;
    const contar = () => {
      pedidos += 1;
      return HttpResponse.json([]);
    };
    server.use(http.get(`${API}/users/me`, contar), http.get(`${API}/ranking`, contar));
    renderApp();

    expect(screen.getByRole('heading', { name: 'Jornada Bíblica', level: 1 })).toBeInTheDocument();
    const passos = within(screen.getByTestId('inicio-como')).getAllByRole('listitem');
    expect(passos).toHaveLength(3);
    expect(screen.getByTestId('inicio-comecar')).toBeInTheDocument();
    expect(screen.queryByTestId('inicio-progresso')).not.toBeInTheDocument();
    expect(screen.queryByTestId('inicio-continuar')).not.toBeInTheDocument();
    await screen.findByTestId('versiculo-cartao');
    expect(pedidos).toBe(0);
  });

  it.each([
    ['paz', '/biblia/Salmos/23'],
    ['sabedoria', '/biblia/Provérbios/1'],
    ['jesus', '/biblia/João/1'],
    ['comeco', '/biblia/Gênesis/1'],
  ])('o atalho "%s" abre %s', async (id, destino) => {
    const { user } = renderApp();
    await user.click(screen.getByTestId(`comecar-${id}`));
    expect(rota()).toBe(destino);
  });

  it('"Continuar lendo" volta ao último capítulo, também sem login', async () => {
    guardarLeitura({ livro: 'Gênesis', capitulo: 2 });
    const { user } = renderApp();
    expect(screen.getByText('Gênesis 2', { selector: '.inicio-capitulo' })).toBeInTheDocument();
    await user.click(screen.getByTestId('continuar-leitura'));
    expect(rota()).toBe('/biblia/Gênesis/2');
  });
});

describe('página inicial com login', () => {
  it('cumprimenta pelo primeiro nome e mostra pontos, lugar e quanto falta', async () => {
    perfil({ name: '  Ana Maria Souza ' });
    renderApp({ signedIn: true });

    expect(await screen.findByRole('heading', { name: 'Olá, Ana!', level: 1 })).toBeInTheDocument();
    expect(screen.getByTestId('progresso-pontos')).toHaveTextContent('12');
    expect(screen.getByTestId('progresso-posicao')).toHaveTextContent('2º');
    expect(await recado()).toHaveTextContent('Faltam 8 pontos para chegar ao 1º lugar.');
    expect(screen.getByRole('progressbar')).toHaveAttribute('max', '20');
    expect(screen.queryByTestId('inicio-como')).not.toBeInTheDocument();
  });

  it.each([
    ['0 ponto', 0, [{ _id: 'u1', name: 'Ana', score: 0 }], /primeira pergunta/, false],
    ['em primeiro', 30, [{ _id: 'u1', name: 'Ana', score: 30 }], /topo do ranking/, true],
    [
      'falta um',
      4,
      [
        { _id: 'u2', name: 'Beto', score: 5 },
        { _id: 'u1', name: 'Ana', score: 4 },
      ],
      /^Falta 1 ponto para chegar ao 1º lugar\.$/,
      true,
    ],
    ['ranking fora do formato', 4, { erro: 'x' }, /vale 1 ponto/, false],
  ])('%s', async (_nome, score, lista, texto, temLugar) => {
    perfil({ score });
    ranking(lista);
    renderApp({ signedIn: true });

    expect((await recado()).textContent).toMatch(texto);
    expect(screen.queryAllByTestId('progresso-posicao')).toHaveLength(temLugar ? 1 : 0);
  });

  it('falha: o resto da página continua, e "Tentar de novo" leva o foco ao título', async () => {
    let chamadas = 0;
    server.use(
      http.get(`${API}/users/me`, () => {
        chamadas += 1;
        return chamadas === 1 ? HttpResponse.json({ name: 5 }) : HttpResponse.json(USER_PROFILE);
      }),
    );
    const { user } = renderApp({ signedIn: true });
    await user.click(await screen.findByRole('button', { name: 'Tentar de novo' }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByTestId('inicio-comecar')).toBeInTheDocument();
    expect(await screen.findByTestId('progresso-pontos')).toHaveTextContent('12');
  });

  it('acesso vencido: a página inicial continua aberta, como para quem visita', async () => {
    server.use(http.get(`${API}/users/me`, () => new HttpResponse(null, { status: 401 })));
    renderApp({ signedIn: true });
    await waitFor(() =>
      expect(screen.getByTestId('inicio-principal')).toHaveTextContent('Começar agora'),
    );
    expect(rota()).toBe('/');
    expect(screen.getByTestId('menu-entrar')).toBeInTheDocument();
    expect(screen.queryByTestId('estado-erro')).not.toBeInTheDocument();
  });
});

describe('minhaSituacao', () => {
  const pessoas = RANKING.map((p) => ({ id: p._id, nome: p.name, pontos: p.score }));

  it('aponta para o lugar logo acima, contando empates', () => {
    expect(minhaSituacao(pessoas, 'u4')).toEqual({
      posicao: 4,
      total: 4,
      proxima: { posicao: 2, pontos: 12, faltam: 12 },
    });
  });

  it('quem não está na lista não tem situação', () => {
    expect(minhaSituacao(pessoas, 'zz')).toBeNull();
  });
});
