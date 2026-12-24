import { describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY, createSessionStore } from './sessionStore.js';

describe('SessionStore', () => {
  it('grava e lê o token: start passa para signed-in', () => {
    const store = createSessionStore();
    expect(store.current()).toEqual({ status: 'signed-out', reason: null, generation: 0 });

    store.start('token-abc');

    expect(store.current().status).toBe('signed-in');
    expect(store.token()).toBe('token-abc');
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe('token-abc');
  });

  it('ao recarregar com token guardado o estado inicial é signed-in', () => {
    window.localStorage.setItem(TOKEN_KEY, 'guardado');

    const store = createSessionStore();

    expect(store.current().status).toBe('signed-in');
    expect(store.token()).toBe('guardado');
  });

  it('end apaga o token, passa para signed-out e informa o motivo', () => {
    const store = createSessionStore();
    store.start('t');

    expect(store.end('logout')).toBe(true);

    expect(store.current()).toMatchObject({ status: 'signed-out', reason: 'logout' });
    expect(store.token()).toBeNull();
    expect(window.localStorage.getItem(TOKEN_KEY)).toBeNull();
    // Sem sessão não há o que encerrar: nada muda e nada é avisado.
    expect(store.end('rejected-token')).toBe(false);
    expect(store.current().reason).toBe('logout');
  });

  it('comparar e limpar: end com geração antiga é ignorado e não derruba a sessão nova', () => {
    const store = createSessionStore();
    store.start('primeiro');
    const antiga = store.current().generation;
    store.start('segundo');

    expect(store.end('rejected-token', antiga)).toBe(false);
    expect(store.current().status).toBe('signed-in');
    expect(store.token()).toBe('segundo');

    expect(store.end('rejected-token', store.current().generation)).toBe(true);
    expect(store.current()).toMatchObject({ status: 'signed-out', reason: 'rejected-token' });
  });

  it('se o armazenamento recusar gravar, recua para a memória e avisa uma vez', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const broken = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('cheio');
      },
      removeItem: () => {
        throw new Error('bloqueado');
      },
    };
    const store = createSessionStore({ storage: () => broken });

    expect(store.current().status).toBe('signed-out');
    store.start('so-em-memoria');
    expect(store.current().status).toBe('signed-in');
    expect(store.token()).toBe('so-em-memoria');

    store.end('logout');
    expect(store.token()).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('só a chave do token é gravada: nenhum outro dado do usuário', () => {
    const store = createSessionStore();
    store.start('t-1');
    store.end('rejected-token');
    store.start('t-2');

    expect(Object.keys(window.localStorage)).toEqual([TOKEN_KEY]);
    expect(window.localStorage.getItem(TOKEN_KEY)).toBe('t-2');
    expect(() => store.start('')).toThrow();
  });

  it('subscribe avisa a cada mudança, cancela e isola ouvintes com defeito', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = createSessionStore();
    const seen = [];
    const unsubscribe = store.subscribe((state) => seen.push(state.status));
    store.subscribe(() => {
      throw new Error('defeito');
    });

    store.start('t');
    store.end('logout');
    unsubscribe();
    store.start('t2');

    expect(seen).toEqual(['signed-in', 'signed-out']);
    expect(error).toHaveBeenCalled();
    expect(store.current().status).toBe('signed-in');
  });
});
