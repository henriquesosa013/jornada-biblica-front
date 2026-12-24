import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from '../shared/apiClient.js';
import { createSessionStore } from '../shared/sessionStore.js';
import { carregarLivros } from './bibleApi.js';
import useApiList from './useApiList.js';

// Chamada que só termina quando o teste manda.
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('useApiList', () => {
  it('chave nula dá idle e não chama a busca', () => {
    const buscar = vi.fn();
    const { result } = renderHook(() => useApiList(null, buscar));

    expect(result.current.estado).toBe('idle');
    expect(result.current.dados).toEqual([]);
    expect(buscar).not.toHaveBeenCalled();
  });

  it('fica pendente até a resposta e então entrega os dados (ready)', async () => {
    const chamada = deferred();
    const { result } = renderHook(() => useApiList('livros', () => chamada.promise));

    expect(result.current.estado).toBe('pendente');

    await act(async () => chamada.resolve({ ok: true, data: ['Gênesis', 'Êxodo'] }));

    expect(result.current.estado).toBe('ready');
    expect(result.current.dados).toEqual(['Gênesis', 'Êxodo']);
  });

  it('lista vazia vira empty, e falha vira error', async () => {
    const vazio = renderHook(() => useApiList('a', async () => ({ ok: true, data: [] })));
    const falha = renderHook(() =>
      useApiList('b', async () => ({ ok: false, kind: 'unavailable' })),
    );
    await act(async () => {});

    expect(vazio.result.current.estado).toBe('empty');
    expect(falha.result.current.estado).toBe('error');
    expect(falha.result.current.dados).toEqual([]);
  });

  it('uma busca que lança vira error em vez de quebrar a tela', async () => {
    const { result } = renderHook(() =>
      useApiList('a', () => Promise.reject(new Error('inesperado'))),
    );
    await act(async () => {});

    expect(result.current.estado).toBe('error');
  });

  it('tentarDeNovo repete a chamada e volta a pendente antes da nova resposta', async () => {
    const respostas = [{ ok: false, kind: 'unavailable' }];
    const segunda = deferred();
    const buscar = vi.fn(() =>
      respostas.length > 0 ? Promise.resolve(respostas.shift()) : segunda.promise,
    );
    const { result } = renderHook(() => useApiList('livros', buscar));
    await act(async () => {});
    expect(result.current.estado).toBe('error');

    act(() => result.current.tentarDeNovo());

    expect(buscar).toHaveBeenCalledTimes(2);
    expect(result.current.estado).toBe('pendente');

    await act(async () => segunda.resolve({ ok: true, data: ['Gênesis'] }));
    expect(result.current.estado).toBe('ready');
    expect(result.current.dados).toEqual(['Gênesis']);
  });

  it('trocar a chave já mostra pendente sem os dados antigos e descarta a resposta antiga', async () => {
    const antiga = deferred();
    const nova = deferred();
    const promessas = [antiga.promise, nova.promise];
    const buscar = vi.fn(() => promessas.shift());
    const { result, rerender } = renderHook(({ chave }) => useApiList(chave, buscar), {
      initialProps: { chave: 'Gênesis' },
    });

    rerender({ chave: 'Êxodo' });
    // Na renderização logo após a troca, nada da chave antiga aparece.
    expect(result.current.estado).toBe('pendente');
    expect(result.current.dados).toEqual([]);

    await act(async () => nova.resolve({ ok: true, data: [1, 2] }));
    await act(async () => antiga.resolve({ ok: true, data: [9, 9, 9] }));

    expect(result.current.estado).toBe('ready');
    expect(result.current.dados).toEqual([1, 2]);
  });

  it('em modo estrito a resposta da primeira execução do efeito não vence a da segunda', async () => {
    const chamadas = [deferred(), deferred()];
    let indice = 0;
    const buscar = vi.fn(() => chamadas[indice++].promise);
    const { result } = renderHook(() => useApiList('livros', buscar), { wrapper: StrictMode });

    expect(buscar).toHaveBeenCalledTimes(2);
    await act(async () => chamadas[1].resolve({ ok: true, data: ['vale'] }));
    await act(async () => chamadas[0].resolve({ ok: true, data: ['descartada'] }));

    expect(result.current.estado).toBe('ready');
    expect(result.current.dados).toEqual(['vale']);
  });

  it('com o ApiClient: pendente antes de 1 s, loading aos 1 s, slow aos 5 s e error aos 60 s', async () => {
    vi.useFakeTimers();
    // Resposta que nunca chega; só o aborto do limite de 60 s a encerra.
    const fetchImpl = (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('abortado')));
      });
    const apiClient = createApiClient({
      baseUrl: 'http://localhost:3000',
      sessionStore: createSessionStore(),
      fetchImpl,
    });
    const { result } = renderHook(() =>
      useApiList('livros', (opcoes) => carregarLivros(apiClient, opcoes)),
    );

    await act(() => vi.advanceTimersByTimeAsync(999));
    expect(result.current.estado).toBe('pendente');
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(result.current.estado).toBe('loading');
    await act(() => vi.advanceTimersByTimeAsync(4000));
    expect(result.current.estado).toBe('slow');
    await act(() => vi.advanceTimersByTimeAsync(55000));
    expect(result.current.estado).toBe('error');
  });
});
