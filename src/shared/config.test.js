import { describe, expect, it } from 'vitest';
import { LOCAL_DEFAULT_API_URL, TIMING, config, resolveApiUrl } from './config.js';

describe('config', () => {
  it('lê o endereço da API de VITE_API_URL', () => {
    expect(resolveApiUrl({ VITE_API_URL: 'https://api.exemplo.com', MODE: 'publish' })).toBe(
      'https://api.exemplo.com',
    );
  });

  it('remove a barra final do endereço', () => {
    expect(resolveApiUrl({ VITE_API_URL: 'http://localhost:3000///', MODE: 'local' })).toBe(
      'http://localhost:3000',
    );
  });

  it('no modo local usa o valor padrão quando a variável falta ou está em branco', () => {
    expect(resolveApiUrl({ MODE: 'local' })).toBe(LOCAL_DEFAULT_API_URL);
    expect(resolveApiUrl({ VITE_API_URL: '   ', MODE: 'development' })).toBe(LOCAL_DEFAULT_API_URL);
    expect(resolveApiUrl()).toBe(LOCAL_DEFAULT_API_URL);
  });

  it('no modo de publicação, sem a variável, falha com mensagem clara', () => {
    expect(() => resolveApiUrl({ MODE: 'publish' })).toThrow('VITE_API_URL não foi definida');
    expect(() => resolveApiUrl({ VITE_API_URL: '', MODE: 'publish' })).toThrow(
      'VITE_API_URL não foi definida',
    );
  });

  it('concentra as constantes de tempo de 1 s, 5 s e 60 s', () => {
    expect(TIMING).toEqual({ loadingMs: 1000, slowMs: 5000, timeoutMs: 60000 });
    expect(Object.isFrozen(TIMING)).toBe(true);
    expect(config.timeoutMs).toBe(60000);
    expect(typeof config.apiUrl).toBe('string');
  });
});
