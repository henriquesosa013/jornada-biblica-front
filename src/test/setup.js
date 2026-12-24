import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from './server.js';

// Qualquer chamada sem resposta simulada é erro de teste, nunca rede de verdade.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

afterEach(() => {
  server.resetHandlers();
  // Os testes de `build/` rodam no Node, sem DOM.
  if (typeof window !== 'undefined') {
    cleanup();
    window.localStorage.clear();
  }
});

afterAll(() => server.close());
