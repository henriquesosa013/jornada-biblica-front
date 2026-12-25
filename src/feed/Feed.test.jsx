import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../test/renderApp.jsx';
import { API, server, USER_PROFILE } from '../test/server.js';
import { reduzirFoto } from './reduzirFoto.js';

vi.mock('./reduzirFoto.js', () => ({ reduzirFoto: vi.fn() }));

const post = (n, resto) => ({
  _id: `p${n}`,
  description: `Texto ${n}`,
  photo: null,
  createdAt: new Date().toISOString(),
  autor: 'Beto',
  meu: false,
  ...resto,
});
const abrir = () => renderApp({ route: '/feed', signedIn: true });
const textos = () => screen.getAllByTestId('publicacao').map((li) => li.textContent);

let posts;
let apagados;
beforeEach(() => {
  posts = [post(2, { meu: true, autor: 'Ana' }), post(1, { photo: 'abc-1.jpg' })];
  apagados = [];
  URL.createObjectURL = vi.fn(() => 'blob:previa');
  URL.revokeObjectURL = vi.fn();
  server.use(
    http.get(`${API}/feed`, ({ request }) => {
      const antes = new URL(request.url).searchParams.get('antes');
      return HttpResponse.json(antes ? [post(0)] : posts);
    }),
    http.delete(`${API}/feed`, ({ request }) => {
      const id = new URL(request.url).searchParams.get('id');
      apagados.push(id);
      posts = posts.filter((p) => p._id !== id);
      return HttpResponse.json({});
    }),
  );
});

describe('Feed', () => {
  it('mostra autor, texto e foto, e só deixa apagar a própria publicação', async () => {
    const { user } = abrir();
    expect(await screen.findByAltText('Foto de Beto')).toHaveAttribute(
      'src',
      `${API}/feed/photo/abc-1.jpg`,
    );
    expect(screen.getByTestId('menu-feed')).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByTestId('apagar-publicacao')).toHaveLength(1);

    await user.click(screen.getByTestId('apagar-publicacao'));
    expect(screen.getByRole('button', { name: 'Não' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Não' }));
    expect(apagados).toEqual([]);

    await user.click(screen.getByTestId('apagar-publicacao'));
    await user.click(screen.getByRole('button', { name: 'Sim, apagar' }));
    await waitFor(() => expect(textos()).toHaveLength(1));
    expect(apagados).toEqual(['p2']);
  });

  it('denuncia com motivo: a publicação some e a tela confirma', async () => {
    posts = [post(1, { autorId: 'u2' }), post(2, { meu: true, autorId: 'u1', emAnalise: true })];
    const enviados = [];
    server.use(
      http.post(`${API}/feed/report`, async ({ request }) => {
        const id = new URL(request.url).searchParams.get('id');
        enviados.push([id, await request.json()]);
        posts = posts.filter((p) => p._id !== id);
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const { user } = abrir();
    // Só na publicação dos outros; a minha, denunciada por outros, diz que está em análise.
    await user.click(await screen.findByRole('button', { name: 'Denunciar ou bloquear Beto' }));
    expect(screen.getAllByTestId('abrir-opcoes')).toHaveLength(1);
    expect(screen.getByText(/Em análise/)).toBeInTheDocument();
    expect(screen.getByTestId('denunciar')).toBeDisabled();
    await user.click(screen.getByLabelText('Alguém pode estar em perigo'));
    await user.click(screen.getByTestId('denunciar'));
    expect(await screen.findByText(/Denúncia enviada/)).toBeInTheDocument();
    await waitFor(() => expect(textos()).toHaveLength(1));
    expect(enviados).toEqual([['p1', { motivo: 'perigo' }]]);
  });

  it('bloqueia quem publicou, depois de confirmar; com falha, nada some', async () => {
    posts = [post(1, { autorId: 'u2' })];
    const enviados = [];
    server.use(
      http.post(`${API}/blocks`, async ({ request }) => {
        enviados.push(await request.json());
        posts = [];
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    server.use(
      http.post(`${API}/blocks`, () => new HttpResponse(null, { status: 500 }), { once: true }),
    );
    const { user } = abrir();
    const bloquear = async () => {
      await user.click(screen.getByTestId('bloquear'));
      await user.click(screen.getByTestId('bloquear-sim'));
    };
    await user.click(await screen.findByTestId('abrir-opcoes'));
    await bloquear();
    expect(
      await screen.findByText(/Não/, { selector: '[role=alert] *, [role=alert]' }),
    ).toBeInTheDocument();
    expect(textos()).toHaveLength(1);
    await bloquear();
    expect(await screen.findByText(/Beto: pessoa bloqueada/)).toBeInTheDocument();
    expect(enviados[0]).toEqual({ userid: 'u2' });
  });

  it('quem administra pode apagar qualquer publicação', async () => {
    server.use(
      http.get(`${API}/users/me`, () => HttpResponse.json({ ...USER_PROFILE, isadm: true })),
    );
    abrir();
    await waitFor(() => expect(screen.getAllByTestId('apagar-publicacao')).toHaveLength(2));
  });

  it('publica com foto: envia a foto menor e depois o texto', async () => {
    const menor = new Blob(['menor'], { type: 'image/jpeg' });
    reduzirFoto.mockResolvedValue(menor);
    const recebidos = [];
    server.use(
      http.post(`${API}/upload-feed`, ({ request }) => {
        recebidos.push(request.headers.get('content-type').split(';')[0]);
        return HttpResponse.json({ filename: 'nova-1.jpg' });
      }),
      http.post(`${API}/feed`, async ({ request }) => {
        const corpo = await request.json();
        recebidos.push(corpo);
        posts = [post(3, corpo), ...posts];
        return HttpResponse.json({}, { status: 201 });
      }),
    );
    const { user } = abrir();
    await user.type(await screen.findByTestId('campo-publicacao'), ' Olá ');
    await user.upload(
      screen.getByTestId('escolher-foto'),
      new File(['grande'], 'f.png', { type: 'image/png' }),
    );
    expect(await screen.findByAltText('Foto escolhida')).toHaveAttribute('src', 'blob:previa');
    await user.click(screen.getByTestId('publicar'));

    expect(await screen.findByText('Publicado.')).toBeInTheDocument();
    expect(recebidos).toEqual(['multipart/form-data', { description: 'Olá', photo: 'nova-1.jpg' }]);
    await waitFor(() => expect(textos()).toHaveLength(3));
    expect(screen.getByTestId('campo-publicacao')).toHaveValue('');
    expect(screen.queryByAltText('Foto escolhida')).not.toBeInTheDocument();
  });

  it('não publica vazio, avisa foto que não abre e mantém o texto se a API falhar', async () => {
    reduzirFoto.mockRejectedValue(new Error('não é imagem'));
    server.use(http.post(`${API}/feed`, () => new HttpResponse(null, { status: 500 })));
    const { user } = abrir();
    await user.click(await screen.findByTestId('publicar'));
    expect(screen.getByTestId('campo-publicacao')).toHaveFocus();
    expect(screen.getByText('Escreva alguma coisa para publicar.')).toBeInTheDocument();

    await user.upload(
      screen.getByTestId('escolher-foto'),
      new File(['x'], 'f.png', { type: 'image/png' }),
    );
    expect(await screen.findByText(/Não foi possível abrir essa foto/)).toBeInTheDocument();

    await user.type(screen.getByTestId('campo-publicacao'), 'Oi');
    await user.click(screen.getByTestId('publicar'));
    expect(await screen.findByText(/Não foi possível publicar/)).toBeInTheDocument();
    expect(screen.getByTestId('campo-publicacao')).toHaveValue('Oi');
  });

  it('avisa quando passou do limite de publicações do dia, e guarda o texto', async () => {
    server.use(http.post(`${API}/feed`, () => new HttpResponse(null, { status: 429 })));
    const { user } = abrir();
    await user.type(await screen.findByTestId('campo-publicacao'), 'Oi');
    await user.click(screen.getByTestId('publicar'));
    expect(await screen.findByText(/já publicou 10 vezes hoje/)).toBeInTheDocument();
    expect(screen.getByTestId('campo-publicacao')).toHaveValue('Oi');
  });

  it('avisa quando passou do limite de fotos do dia, e não publica sem a foto', async () => {
    reduzirFoto.mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
    const { user, apiClient } = abrir();
    await screen.findByTestId('campo-publicacao');
    // Sem o MSW: neste ambiente ele às vezes interrompe o envio de um arquivo.
    const request = vi.spyOn(apiClient, 'request');
    request.mockResolvedValue({ ok: false, kind: 'limit' });
    await user.type(await screen.findByTestId('campo-publicacao'), 'Oi');
    await user.upload(
      screen.getByTestId('escolher-foto'),
      new File(['x'], 'f.png', { type: 'image/png' }),
    );
    await screen.findByAltText('Foto escolhida');
    await user.click(screen.getByTestId('publicar'));
    expect(await screen.findByText(/já enviou 5 fotos hoje/)).toBeInTheDocument();
    expect(request.mock.calls.map(([{ path }]) => path)).toEqual(['/upload-feed']);
  });

  it('"Ver mais antigas" acrescenta a página seguinte', async () => {
    posts = Array.from({ length: 20 }, (_, i) => post(100 - i));
    const { user } = abrir();
    await user.click(await screen.findByTestId('ver-mais'));
    await waitFor(() => expect(textos()).toHaveLength(21));
    expect(screen.queryByTestId('ver-mais')).not.toBeInTheDocument();
  });

  it('vazio convida a publicar, e o texto das pessoas nunca vira HTML', async () => {
    posts = [];
    const { unmount } = abrir();
    expect(await screen.findByTestId('feed-vazio')).toBeInTheDocument();
    unmount();
    posts = [post(1, { description: '<b>oi</b>', photo: '../../x.jpg' })];
    abrir();
    const li = await screen.findByTestId('publicacao');
    expect(within(li).getByText('<b>oi</b>')).toBeInTheDocument();
    expect(within(li).queryByRole('img')).not.toBeInTheDocument();
  });
});
