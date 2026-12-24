import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server } from '../test/server.js';

const rel = (id, pessoaId, name) => ({ _id: id, pessoa: { _id: pessoaId, name, score: 1 } });
const abrir = () => renderApp({ route: '/amigos', signedIn: true });
const idDe = (request) => new URL(request.url).searchParams.get('id');

let lista;
let chamadas;
beforeEach(() => {
  lista = {
    amigos: [rel('r1', 'u2', 'Beto')],
    recebidos: [rel('r2', 'u3', 'Carla')],
    enviados: [rel('r3', 'u4', 'Davi')],
  };
  chamadas = [];
  server.use(
    http.get(`${API}/friends`, () => HttpResponse.json(lista)),
    http.put(`${API}/socialnetwork`, ({ request }) => {
      chamadas.push(`aceitar ${idDe(request)}`);
      lista = { ...lista, amigos: [...lista.amigos, ...lista.recebidos], recebidos: [] };
      return HttpResponse.json({});
    }),
    http.delete(`${API}/socialnetwork`, ({ request }) => {
      const id = idDe(request);
      chamadas.push(`remover ${id}`);
      const sem = (l) => l.filter((r) => r._id !== id);
      lista = {
        amigos: sem(lista.amigos),
        recebidos: sem(lista.recebidos),
        enviados: sem(lista.enviados),
      };
      return HttpResponse.json({});
    }),
    http.post(`${API}/socialnetwork`, async ({ request }) => {
      const { friendid } = await request.json();
      chamadas.push(`pedir ${friendid}`);
      lista = { ...lista, enviados: [...lista.enviados, rel('r9', friendid, 'Eva')] };
      return HttpResponse.json({}, { status: 201 });
    }),
    http.get(`${API}/users/search`, () =>
      HttpResponse.json([
        { _id: 'u2', name: 'Beto', score: 1 },
        { _id: 'u4', name: 'Davi', score: 2 },
        { _id: 'u3', name: 'Carla', score: 3 },
        { _id: 'u5', name: 'Eva', score: 0 },
      ]),
    ),
  );
});

describe('Amigos', () => {
  it('aceita, cancela e desfaz (com confirmação)', async () => {
    const { user } = abrir();
    await user.click(await screen.findByRole('button', { name: 'Aceitar Carla' }));
    await waitFor(() =>
      expect(screen.queryByText('Querem ser seus amigos')).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('heading', { name: 'Amigos' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Cancelar o pedido para Davi' }));
    await waitFor(() => expect(screen.queryByText('Davi')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Desfazer amizade com Beto' }));
    expect(chamadas).toEqual(['aceitar r2', 'remover r3']);
    await user.click(screen.getByRole('button', { name: 'Sim, desfazer' }));
    await waitFor(() => expect(screen.queryByText('Beto')).not.toBeInTheDocument());
  });

  it('procura pelo nome e mostra a situação de cada pessoa', async () => {
    const { user } = abrir();
    await user.type(await screen.findByTestId('campo-busca'), 'a');
    await user.click(screen.getByTestId('buscar'));
    expect(screen.getByText('Digite pelo menos 2 letras do nome.')).toBeInTheDocument();

    await user.type(screen.getByTestId('campo-busca'), 'na');
    await user.click(screen.getByTestId('buscar'));
    const achadas = await screen.findAllByTestId('pessoa-encontrada');
    expect(achadas.map((li) => li.textContent)).toEqual([
      'Beto 1 pontoJá é seu amigo',
      'Davi 2 pontosPedido enviado',
      'Carla 3 pontosAceitar pedido',
      'Eva 0 pontosAdicionar',
    ]);
    await user.click(within(achadas[3]).getByRole('button', { name: 'Adicionar Eva' }));
    await waitFor(() =>
      expect(screen.getAllByTestId('pessoa-encontrada')[3]).toHaveTextContent('Pedido enviado'),
    );
    await user.click(screen.getByRole('button', { name: 'Aceitar o pedido de Carla' }));
    await waitFor(() => expect(chamadas).toEqual(['pedir u5', 'aceitar r2']));
  });

  it('avisa quando não acha ninguém e quando a busca ou a ação falha', async () => {
    server.use(http.get(`${API}/users/search`, () => HttpResponse.json([])));
    const { user } = abrir();
    await user.type(await screen.findByTestId('campo-busca'), 'zz');
    await user.click(screen.getByTestId('buscar'));
    expect(await screen.findByText('Ninguém encontrado com esse nome.')).toBeInTheDocument();

    server.use(
      http.get(`${API}/users/search`, () => new HttpResponse(null, { status: 500 })),
      http.put(`${API}/socialnetwork`, () => new HttpResponse(null, { status: 404 })),
    );
    await user.click(screen.getByTestId('buscar'));
    expect(await screen.findByText(/Não foi possível procurar/)).toBeInTheDocument();
    await user.click(screen.getByTestId('aceitar'));
    expect(await screen.findByText('Não deu certo. Tente de novo.')).toBeInTheDocument();
  });

  it('desafia: abre a batalha, ou avisa que já há uma', async () => {
    server.use(
      http.post(`${API}/battles`, () => new HttpResponse(null, { status: 409 }), { once: true }),
      http.post(`${API}/battles`, () => HttpResponse.json({ _id: 'b1', situacao: 'jogar' })),
      http.get(`${API}/battles`, () => HttpResponse.json({ placar: {}, batalhas: [] })),
    );
    const { user } = abrir();
    await user.click(await screen.findByTestId('desafiar'));
    expect(await screen.findByText(/já têm uma batalha aberta/)).toBeInTheDocument();
    await user.click(screen.getByTestId('desafiar'));
    await waitFor(() => expect(screen.getByTestId('rota-atual')).toHaveTextContent('/batalhas/b1'));
    expect(await screen.findByText('Essa batalha não existe mais.')).toBeInTheDocument();
  });

  it('bloqueia quem mandou pedido e depois desbloqueia', async () => {
    let bloqueados = [];
    server.use(
      http.get(`${API}/blocks`, () => HttpResponse.json(bloqueados)),
      http.post(`${API}/blocks`, async ({ request }) => {
        const { userid } = await request.json();
        bloqueados = [{ _id: userid, name: 'Carla' }];
        lista = { ...lista, recebidos: [] };
        return HttpResponse.json({}, { status: 201 });
      }),
      http.delete(`${API}/blocks`, () => {
        bloqueados = [];
        return HttpResponse.json({});
      }),
    );
    const { user } = abrir();
    await user.click(await screen.findByRole('button', { name: 'Bloquear Carla' }));
    expect(screen.queryByTestId('bloqueados')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('bloquear-sim'));
    await user.click(await screen.findByRole('button', { name: 'Desbloquear Carla' }));
    await waitFor(() => expect(screen.queryByTestId('bloqueados')).not.toBeInTheDocument());
    expect(screen.queryByTestId('aceitar')).not.toBeInTheDocument();
  });

  it('sem amigos, convida a procurar; com erro, oferece tentar de novo', async () => {
    server.use(http.get(`${API}/friends`, () => HttpResponse.json({ erro: 1 }), { once: true }));
    lista = { amigos: [], recebidos: [], enviados: [] };
    const { user } = abrir();
    await user.click(await screen.findByTestId('tentar-de-novo'));
    expect(await screen.findByText(/Você ainda não tem amigos aqui/)).toBeInTheDocument();
  });
});
