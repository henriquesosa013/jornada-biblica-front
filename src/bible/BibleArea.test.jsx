import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { API, BIBLE_BOOKS, server } from '../test/server.js';
import { renderApp } from '../test/renderApp.jsx';
import { linkBiblia } from './localizacao.js';

const route = () => screen.getByTestId('rota-atual').textContent;

const texts = (elements) => elements.map((element) => element.textContent);

async function livrosCarregados() {
  return screen.findByRole('list', { name: 'Livros' });
}

describe('Área Bíblia: abrir e escolher', () => {
  it('abre /biblia sem login, com os livros na ordem da API e as outras colunas sem escolha', async () => {
    renderApp({ route: '/biblia' });

    expect(screen.getByRole('heading', { name: 'Bíblia', level: 1 })).toBeInTheDocument();
    const lista = await livrosCarregados();
    expect(texts(within(lista).getAllByRole('button'))).toEqual(BIBLE_BOOKS);
    expect(screen.getByText('Escolha um livro para começar.')).toBeInTheDocument();
    expect(screen.getByText('Escolha um capítulo.')).toBeInTheDocument();
    expect(screen.getByTestId('menu-biblia')).toHaveAttribute('aria-current', 'page');
  });

  it('escolher livro e capítulo muda o endereço e mostra o texto em ordem, sem alteração', async () => {
    const { user } = renderApp({ route: '/biblia' });
    await livrosCarregados();

    await user.click(screen.getByRole('button', { name: 'Gênesis' }));
    expect(route()).toBe(linkBiblia('Gênesis'));
    // Capítulos chegam fora de ordem (3, 1, 2) e aparecem em ordem numérica.
    const grade = await screen.findByRole('group', { name: 'Capítulos' });
    expect(
      within(grade)
        .getAllByRole('button')
        .map((botao) => botao.getAttribute('aria-label')),
    ).toEqual(['Capítulo 1', 'Capítulo 2', 'Capítulo 3']);
    expect(screen.getByRole('button', { name: 'Gênesis' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByText('Escolha um capítulo.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Capítulo 1' }));
    expect(route()).toBe(linkBiblia('Gênesis', 1));
    expect(screen.getByRole('heading', { name: 'Gênesis 1', level: 3 })).toBeInTheDocument();
    const versiculos = await screen.findAllByTestId('versiculo');
    expect(texts(versiculos)).toEqual([
      '1 No princípio Deus criou os céus e a terra.',
      '2 A terra era sem forma e vazia.',
      '3 Disse Deus: Haja luz.',
    ]);
    expect(screen.getByRole('button', { name: 'Capítulo 1' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('recarregar em /biblia/<livro>/<n> abre o mesmo capítulo, com livro e capítulo marcados', async () => {
    renderApp({ route: linkBiblia('1 Samuel', 1) });

    expect(screen.getByRole('heading', { name: '1 Samuel 1', level: 3 })).toBeInTheDocument();
    expect(await screen.findByText('Havia um homem de Ramataim.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: '1 Samuel' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(await screen.findByRole('button', { name: 'Capítulo 1' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('"voltar" volta à escolha anterior e a tela segue o endereço', async () => {
    const { user } = renderApp({ route: '/biblia' });
    await livrosCarregados();

    await user.click(screen.getByRole('button', { name: 'Gênesis' }));
    await screen.findByRole('button', { name: 'Capítulo 3' });
    await user.click(screen.getByRole('button', { name: 'Êxodo' }));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Capítulo 3' })).not.toBeInTheDocument(),
    );
    expect(route()).toBe(linkBiblia('Êxodo'));

    await user.click(screen.getByTestId('voltar'));

    expect(route()).toBe(linkBiblia('Gênesis'));
    expect(await screen.findByRole('button', { name: 'Capítulo 3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gênesis' })).toHaveAttribute('aria-current', 'true');
  });
});

describe('Área Bíblia: endereços e falhas', () => {
  it('endereço com capítulo inválido não quebra e não chama a API de versículos', async () => {
    let chamadasDeVersiculos = 0;
    server.use(
      http.get(`${API}/bible/verses`, () => {
        chamadasDeVersiculos += 1;
        return HttpResponse.json([]);
      }),
    );
    renderApp({ route: `${linkBiblia('Gênesis')}/01` });

    expect(screen.getByText('Escolha um capítulo.')).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'Capítulos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Capítulo 1' })).not.toHaveAttribute('aria-current');
    expect(chamadasDeVersiculos).toBe(0);
  });

  it('endereço com mais de dois trechos vale como sem escolha', async () => {
    renderApp({ route: '/biblia/Gênesis/1/extra' });

    expect(screen.getByTestId('tela-biblia')).toBeInTheDocument();
    expect(screen.getByText('Escolha um livro para começar.')).toBeInTheDocument();
    expect(screen.getByText('Escolha um capítulo.')).toBeInTheDocument();
    await livrosCarregados();
  });

  it('livro que não existe mostra o vazio de capítulos e de versículos, sem erro', async () => {
    renderApp({ route: linkBiblia('Inexistente', 1) });

    expect(
      await screen.findByText('Nenhum capítulo encontrado para este livro.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Nenhum versículo encontrado para este capítulo.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Inexistente 1' })).toBeInTheDocument();
    expect(screen.queryByTestId('estado-erro')).not.toBeInTheDocument();
  });

  it('nome com & / % e marcação vai codificado para a API e aparece como texto', async () => {
    const nome = 'A&B/C%<b>x</b>';
    const recebidos = [];
    server.use(
      http.get(`${API}/bible/books`, () => HttpResponse.json([nome])),
      http.get(`${API}/bible/chapters`, ({ request }) => {
        recebidos.push(new URL(request.url).searchParams.get('book'));
        return HttpResponse.json([1]);
      }),
    );
    const { user } = renderApp({ route: '/biblia' });

    await user.click(await screen.findByRole('button', { name: nome }));
    await screen.findByRole('group', { name: 'Capítulos' });

    expect(recebidos).toEqual([nome]);
    expect(route()).toBe(linkBiblia(nome));
    expect(document.querySelector('b')).toBeNull();
  });

  it('a falha de uma coluna não apaga as outras, e "Tentar de novo" repete só a dela', async () => {
    let falhar = true;
    let chamadasDeLivros = 0;
    server.use(
      http.get(`${API}/bible/books`, () => {
        chamadasDeLivros += 1;
        return HttpResponse.json(BIBLE_BOOKS);
      }),
      http.get(`${API}/bible/verses`, () =>
        falhar
          ? new HttpResponse(null, { status: 500 })
          : HttpResponse.json([{ versiculo: 1, texto: 'Agora foi.' }]),
      ),
    );
    const { user } = renderApp({ route: linkBiblia('Gênesis', 1) });

    const aviso = await within(screen.getByTestId('versiculos')).findByTestId('estado-erro');
    expect(aviso).toHaveTextContent('Não foi possível falar com o servidor.');
    // Livros e capítulos continuam na tela, e o cabeçalho também.
    expect(await livrosCarregados()).toBeInTheDocument();
    expect(await screen.findByRole('group', { name: 'Capítulos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gênesis 1' })).toBeInTheDocument();

    falhar = false;
    await user.click(within(aviso).getByRole('button', { name: 'Tentar de novo' }));

    expect(await screen.findByText('Agora foi.')).toBeInTheDocument();
    expect(chamadasDeLivros).toBe(1);
  });

  it('resposta que chega atrasada de um livro antigo é descartada', async () => {
    let liberar;
    const portao = new Promise((resolver) => {
      liberar = resolver;
    });
    server.use(
      http.get(`${API}/bible/chapters`, async ({ request }) => {
        const livro = new URL(request.url).searchParams.get('book');
        if (livro === 'Gênesis') {
          await portao;
          return HttpResponse.json([1, 2, 3]);
        }
        return HttpResponse.json([1, 2]);
      }),
    );
    const { user } = renderApp({ route: '/biblia' });
    await livrosCarregados();

    await user.click(screen.getByRole('button', { name: 'Gênesis' }));
    await user.click(screen.getByRole('button', { name: 'Êxodo' }));
    expect(await screen.findByRole('button', { name: 'Capítulo 2' })).toBeInTheDocument();

    liberar();
    // Dá tempo de a resposta antiga chegar; ela não pode mudar a grade do livro atual.
    await new Promise((resolver) => setTimeout(resolver, 50));

    expect(screen.queryByRole('button', { name: 'Capítulo 3' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Êxodo' })).toHaveAttribute('aria-current', 'true');
  });
});

describe('Área Bíblia: capítulo vizinho e foco', () => {
  it('"Próximo capítulo" e "Capítulo anterior" navegam e levam o foco ao cabeçalho', async () => {
    const { user } = renderApp({ route: linkBiblia('Gênesis', 1) });
    await screen.findByText('Disse Deus: Haja luz.');
    const proximo = await screen.findByRole('button', { name: 'Próximo capítulo' });
    await waitFor(() => expect(proximo).toBeEnabled());
    expect(screen.getByRole('button', { name: 'Capítulo anterior' })).toBeDisabled();

    await user.click(proximo);

    expect(route()).toBe(linkBiblia('Gênesis', 2));
    expect(await screen.findByText('Assim foram acabados os céus.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gênesis 2' })).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Capítulo anterior' }));
    expect(route()).toBe(linkBiblia('Gênesis', 1));
    expect(screen.getByRole('heading', { name: 'Gênesis 1' })).toHaveFocus();
  });

  it('escolher o capítulo pela grade não tira o foco de onde está', async () => {
    const { user } = renderApp({ route: linkBiblia('Gênesis') });
    const botao = await screen.findByRole('button', { name: 'Capítulo 2' });

    await user.click(botao);

    expect(route()).toBe(linkBiblia('Gênesis', 2));
    expect(await screen.findByText('Assim foram acabados os céus.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gênesis 2' })).not.toHaveFocus();
    expect(botao).toHaveFocus();
  });

  it('no fim do livro, leva ao capítulo 1 do livro seguinte; no fim da Bíblia, para', async () => {
    const { user } = renderApp({ route: linkBiblia('Gênesis', 3) });

    await user.click(await screen.findByRole('button', { name: 'Próximo livro: Êxodo' }));
    expect(route()).toBe(linkBiblia('Êxodo', 1));
    expect(await screen.findByText('Estes são os nomes dos filhos.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Êxodo 1' })).toHaveFocus();

    await user.click(screen.getByTestId('livro-1 Samuel'));
    await user.click(await screen.findByTestId('capitulo-3'));
    expect(await screen.findByRole('button', { name: 'Próximo capítulo' })).toBeDisabled();
  });

  it('com o capítulo fora da lista, os dois botões ficam desativados e a grade continua', async () => {
    renderApp({ route: linkBiblia('Gênesis', 40) });

    await screen.findByRole('button', { name: 'Capítulo 3' });
    expect(screen.getByRole('button', { name: 'Capítulo anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Próximo capítulo' })).toBeDisabled();
  });
});

describe('Área Bíblia: chamadas abertas', () => {
  it('com sessão ativa, nada vai para o armazenamento e nenhuma chamada leva o token', async () => {
    const gravar = vi.spyOn(Storage.prototype, 'setItem');
    const autorizacoes = [];
    server.use(
      http.get(`${API}/bible/*`, ({ request }) => {
        autorizacoes.push(request.headers.get('authorization'));
        return HttpResponse.json([]);
      }),
    );
    renderApp({ route: linkBiblia('Gênesis', 1), signedIn: true });
    gravar.mockClear();

    await screen.findByText('Nenhum versículo encontrado para este capítulo.');

    expect(autorizacoes.length).toBeGreaterThanOrEqual(3);
    expect(autorizacoes.every((valor) => valor === null)).toBe(true);
    expect(gravar).not.toHaveBeenCalled();
  });
});
