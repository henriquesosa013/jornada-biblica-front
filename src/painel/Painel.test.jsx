import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server, USER_PROFILE } from '../test/server.js';
import { validarPergunta } from './FormularioDePergunta.jsx';

const RESUMO = {
  pessoas: 10,
  novas: 1,
  suspensas: 1,
  respostas: 80,
  perguntas: 32,
  publicacoes: 7,
  batalhas: 4,
  denuncias: 1,
  duvidas: 2,
};
const abrir = (route = '/painel') => renderApp({ route, signedIn: true });
const erro500 = () => new HttpResponse(null, { status: 500 });
const param = (request, nome) => new URL(request.url).searchParams.get(nome);

let chamadas;
beforeEach(() => {
  chamadas = [];
  server.use(
    http.get(`${API}/users/me`, () => HttpResponse.json({ ...USER_PROFILE, isadm: true })),
    http.get(`${API}/notifications/unread`, () =>
      HttpResponse.json({ total: 0, admin: true, pendencias: 3 }),
    ),
    http.get(`${API}/admin/summary`, () => HttpResponse.json(RESUMO)),
  );
});

describe('Painel', () => {
  it('fica fora do menu e fechado para quem não administra', async () => {
    server.use(
      http.get(`${API}/users/me`, () => HttpResponse.json(USER_PROFILE)),
      http.get(`${API}/notifications/unread`, () => HttpResponse.json({ total: 0, admin: false })),
      http.get(`${API}/admin/summary`, () => {
        chamadas.push('resumo');
        return HttpResponse.json(RESUMO);
      }),
    );
    abrir();
    expect(await screen.findByTestId('painel-negado')).toBeInTheDocument();
    expect(screen.queryByTestId('menu-painel')).not.toBeInTheDocument();
    expect(chamadas).toEqual([]);
  });

  it('mostra no menu o que espera, e o resumo leva até lá', async () => {
    const { user } = abrir();
    expect(await screen.findByTestId('pendencias')).toHaveTextContent('3');
    expect(await screen.findByText('1 publicação denunciada')).toBeInTheDocument();
    expect(screen.getByText('2 dúvidas sem resposta')).toBeInTheDocument();
    expect(screen.getByTestId('numeros')).toHaveTextContent('10 (1 nova nos últimos 7 dias)');

    server.use(http.get(`${API}/fac/submites`, () => HttpResponse.json([])));
    await user.click(screen.getByRole('link', { name: 'Responder' }));
    expect(await screen.findByText('Ninguém enviou dúvidas.')).toBeInTheDocument();
    expect(screen.getByTestId('aba-painel-duvidas')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('menu-painel')).toHaveAttribute('aria-current', 'page');
  });

  it('sem nada esperando, diz isso; endereço errado volta ao resumo', async () => {
    server.use(
      http.get(`${API}/admin/summary`, () =>
        HttpResponse.json({ ...RESUMO, denuncias: 0, duvidas: 0 }),
      ),
    );
    abrir('/painel/nada');
    expect(await screen.findByText('Nada esperando por você.')).toBeInTheDocument();
  });

  it('denúncias: mantém, apaga ou suspende quem publicou', async () => {
    const denuncia = (n, resto) => ({
      post: `p${n}`,
      texto: `Texto ${n}`,
      autor: { _id: `u${n}`, name: `Pessoa ${n}`, suspensa: false, isadm: false },
      motivos: { ofensa: 2, outro: 1 },
      total: 3,
      existe: true,
      escondida: true,
      photo: null,
      ...resto,
    });
    let lista = [
      denuncia(1, { photo: 'abc-1.jpg' }),
      denuncia(2),
      denuncia(3, { existe: false, escondida: false, total: 1, autor: null }),
    ];
    const tirar = (nome) => {
      return ({ request }) => {
        const id = param(request, nome);
        chamadas.push([request.method, id]);
        lista = lista.filter((d) => d.post !== id);
        return HttpResponse.json({});
      };
    };
    server.use(
      http.get(`${API}/admin/reports`, () => HttpResponse.json(lista)),
      http.put(`${API}/admin/reports/keep`, tirar('post')),
      http.delete(`${API}/feed`, tirar('id')),
      http.put(`${API}/admin/users/suspend`, async ({ request }) => {
        chamadas.push([param(request, 'id'), await request.json()]);
        lista = lista.map((d) => ({ ...d, autor: d.autor && { ...d.autor, suspensa: true } }));
        return HttpResponse.json({});
      }),
    );
    const { user } = abrir('/painel/denuncias');
    const [primeira, , terceira] = await screen.findAllByTestId('denuncia');
    expect(primeira).toHaveTextContent(
      '3 denúncias: Ofende ou humilha alguém (2); Outro motivo (1)',
    );
    expect(within(primeira).getByRole('img')).toHaveAttribute('src', `${API}/feed/photo/abc-1.jpg`);
    expect(terceira).toHaveTextContent('já apagou');
    expect(within(terceira).queryByTestId('apagar-denunciada')).not.toBeInTheDocument();

    await user.click(within(primeira).getByTestId('suspender-autor'));
    await user.click(screen.getByTestId('suspender-autor-sim'));
    expect((await screen.findAllByText('Conta suspensa')).length).toBeGreaterThan(0);
    expect(screen.queryByTestId('suspender-autor')).not.toBeInTheDocument();

    await user.click(screen.getAllByTestId('apagar-denunciada')[0]);
    await user.click(screen.getByTestId('apagar-denunciada-sim'));
    await waitFor(() => expect(screen.getAllByTestId('denuncia')).toHaveLength(2));
    await user.click(screen.getAllByTestId('manter')[0]);
    await waitFor(() => expect(screen.getAllByTestId('denuncia')).toHaveLength(1));
    await user.click(screen.getByRole('button', { name: 'Encerrar' }));
    expect(await screen.findByTestId('sem-denuncias')).toBeInTheDocument();
    expect(chamadas).toEqual([
      ['u1', { suspensa: true }],
      ['DELETE', 'p1'],
      ['PUT', 'p2'],
      ['PUT', 'p3'],
    ]);
  });

  it('dúvidas: as sem resposta vêm primeiro, e dá para responder', async () => {
    const duvida = (id, answer) => ({
      _id: id,
      title: `Assunto ${id}`,
      description: 'Texto',
      answer,
      autor: 'Beto',
      createdAt: '2026-03-03T12:00:00Z',
    });
    let todas = [duvida('d1', 'Assim.'), duvida('d3', null)];
    server.use(
      http.get(`${API}/fac/submites`, () => HttpResponse.json(todas)),
      http.put(`${API}/fac/answer`, async ({ request }) => {
        const { answer } = await request.json();
        todas = todas.map((d) => (d._id === 'd3' ? { ...d, answer } : d));
        return HttpResponse.json({});
      }),
    );
    const { user } = abrir('/painel/duvidas');
    const [primeira] = await screen.findAllByTestId('duvida');
    expect(primeira).toHaveTextContent('Assunto d3');
    expect(primeira).toHaveTextContent('Beto, 3 de março de 2026');
    await user.type(screen.getByLabelText('Resposta'), 'Veja o menu');
    await user.click(screen.getByTestId('form-resposta-enviar'));
    await waitFor(() => expect(screen.queryByTestId('form-resposta')).not.toBeInTheDocument());
    expect(screen.getByText('Veja o menu')).toBeInTheDocument();
  });

  it('avisos: escreve para todos e apaga; os pessoais não aparecem', async () => {
    const aviso = (id, resto) => ({
      _id: id,
      tipo: 'geral',
      title: `Aviso ${id}`,
      description: 'Texto',
      createdAt: '2026-03-02T12:00:00Z',
      novo: false,
      ...resto,
    });
    let avisos = [aviso('a1', { tipo: 'amizade' })];
    server.use(
      http.get(`${API}/notifications`, () => HttpResponse.json(avisos)),
      http.post(`${API}/notifications`, async ({ request }) => {
        avisos = [aviso('a2', await request.json()), ...avisos];
        return HttpResponse.json({}, { status: 201 });
      }),
      http.delete(`${API}/notifications`, () => {
        avisos = avisos.slice(1);
        return HttpResponse.json({});
      }),
    );
    server.use(http.delete(`${API}/notifications`, erro500, { once: true }));
    const { user } = abrir('/painel/avisos');
    expect(await screen.findByText('Nenhum aviso recente.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Título'), 'Festa');
    await user.type(screen.getByLabelText('Aviso'), 'Sábado');
    await user.click(screen.getByTestId('form-aviso-enviar'));
    expect(await screen.findByTestId('aviso-geral')).toHaveTextContent('FestaSábado');

    const apagar = async () => {
      await user.click(screen.getByTestId('apagar-aviso'));
      await user.click(screen.getByTestId('apagar-aviso-sim'));
    };
    await apagar();
    expect(await screen.findByText(/Não foi possível apagar/)).toBeInTheDocument();
    await apagar();
    expect(await screen.findByText('Nenhum aviso recente.')).toBeInTheDocument();
  });

  it('pessoas: procura, suspende e libera, sem oferecer a permissão de administrar', async () => {
    let suspensa = false;
    server.use(
      http.get(`${API}/admin/users`, ({ request }) => {
        chamadas.push(['busca', 'suspensas', 'pagina'].map((nome) => param(request, nome)));
        const base = { email: 'x@exemplo.com', score: 1, createdAt: '2026-03-02T12:00:00Z' };
        return HttpResponse.json({
          itens: [
            { _id: 'u1', name: 'Ana', isadm: true, suspensa: false, ...base },
            { _id: 'u2', name: 'Beto', isadm: false, suspensa, ...base },
          ],
          total: 22,
          pagina: Number(param(request, 'pagina')),
          paginas: 2,
        });
      }),
      http.put(`${API}/admin/users/suspend`, async ({ request }) => {
        ({ suspensa } = await request.json());
        return HttpResponse.json({});
      }),
    );
    const { user } = abrir('/painel/pessoas');
    const [ana, beto] = await screen.findAllByTestId('pessoa');
    expect(ana).toHaveTextContent('Administra o site');
    expect(within(ana).queryByRole('button')).not.toBeInTheDocument();
    // A permissão de administrar só se dá no banco de dados.
    expect(within(beto).getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /administra/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Suspender a conta de Beto' }));
    await user.click(screen.getByTestId('suspender-sim'));
    await user.click(await screen.findByRole('button', { name: 'Liberar a conta de Beto' }));
    expect(await screen.findByTestId('suspender')).toBeInTheDocument();

    await user.click(screen.getByTestId('proxima-pagina'));
    expect(await screen.findByText('Página 2 de 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Anterior' }));
    await user.type(await screen.findByLabelText('Nome ou e-mail'), ' be {Enter}');
    await waitFor(() => expect(chamadas.at(-1)).toEqual(['be', 'nao', '1']));
    await user.click(screen.getByTestId('so-suspensas'));
    await waitFor(() => expect(chamadas.at(-1)).toEqual(['be', 'sim', '1']));
  });

  it('perguntas: cria, corrige e apaga', async () => {
    let itens = [
      {
        _id: 'q1',
        question: 'Quem fez a arca?',
        answers: ['Noé', 'Davi'],
        correctAnswer: 0,
        level: 1,
        book: 'Gênesis',
        chapter: 6,
        verseStart: 14,
      },
    ];
    server.use(
      http.get(`${API}/admin/questions`, () =>
        HttpResponse.json({ itens, total: itens.length, pagina: 1, paginas: 1 }),
      ),
      http.post(`${API}/admin/questions`, async ({ request }) => {
        const nova = await request.json();
        chamadas.push(nova);
        itens = [{ _id: 'q2', ...nova }, ...itens];
        return HttpResponse.json({}, { status: 201 });
      }),
      http.put(`${API}/admin/questions`, async ({ request }) => {
        const mudada = await request.json();
        itens = itens.map((q) => (q._id === param(request, 'id') ? { ...q, ...mudada } : q));
        return HttpResponse.json({});
      }),
      http.delete(`${API}/admin/questions`, ({ request }) => {
        itens = itens.filter((q) => q._id !== param(request, 'id'));
        return HttpResponse.json({});
      }),
    );
    server.use(http.put(`${API}/admin/questions`, erro500, { once: true }));
    const { user } = abrir('/painel/perguntas');
    expect(await screen.findByTestId('pergunta')).toHaveTextContent('Certa: Noé');

    await user.click(screen.getByTestId('nova-pergunta'));
    expect(screen.getByLabelText('Pergunta')).toHaveFocus();
    await user.click(screen.getByTestId('salvar-pergunta'));
    expect(screen.getByText('Escreva a pergunta.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Pergunta'), 'Quem abriu o mar?');
    for (const [i, nome] of ['Josué', 'Moisés', 'Elias', 'Arão'].entries()) {
      await user.type(screen.getByLabelText(`Alternativa ${i + 1}`), nome);
    }
    await user.click(screen.getByLabelText('A alternativa 2 é a certa'));
    await user.selectOptions(screen.getByLabelText('Nível'), 'Médio');
    await user.selectOptions(screen.getByLabelText('Livro'), 'Êxodo');
    await user.type(screen.getByLabelText('Capítulo'), '14');
    await user.type(screen.getByLabelText('Versículo'), '21');
    await user.click(screen.getByTestId('salvar-pergunta'));
    expect(await screen.findByText('Pergunta salva.')).toBeInTheDocument();
    expect(chamadas).toEqual([
      {
        question: 'Quem abriu o mar?',
        answers: ['Josué', 'Moisés', 'Elias', 'Arão'],
        correctAnswer: 1,
        level: 2,
        book: 'Êxodo',
        chapter: 14,
        verseStart: 21,
      },
    ]);

    await user.click(await screen.findByRole('button', { name: 'Corrigir: Quem fez a arca?' }));
    expect(screen.getByLabelText('Livro')).toHaveValue('Gênesis');
    await user.type(screen.getByLabelText('Alternativa 1'), ' e filhos');
    await user.click(screen.getByTestId('salvar-pergunta'));
    expect(await screen.findByText(/Não foi possível salvar/)).toBeInTheDocument();
    await user.click(screen.getByTestId('salvar-pergunta'));
    expect(await screen.findByText('Certa: Noé e filhos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Apagar: Quem abriu o mar?' }));
    await user.click(screen.getByTestId('apagar-pergunta-sim'));
    await waitFor(() => expect(screen.getAllByTestId('pergunta')).toHaveLength(1));
  });
});

it('validarPergunta diz o que falta', () => {
  const boa = {
    question: 'P?',
    answers: ['a', 'b'],
    correctAnswer: 0,
    book: 'Rute',
    chapter: '1',
    verseStart: 2,
  };
  expect(validarPergunta(boa)).toBeNull();
  expect(validarPergunta({ ...boa, answers: ['a', ' '] })).toMatch(/todas/);
  expect(validarPergunta({ ...boa, answers: ['a', 'A '] })).toMatch(/repetidas/);
  expect(validarPergunta({ ...boa, correctAnswer: null })).toMatch(/certa/);
  expect(validarPergunta({ ...boa, book: '' })).toMatch(/livro/);
  expect(validarPergunta({ ...boa, chapter: 'x' })).toMatch(/números/);
});
