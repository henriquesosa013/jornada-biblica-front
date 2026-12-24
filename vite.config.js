import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { cspPlugin } from './build/csp-plugin.js';
import { resolveBuildApiUrl } from './build/publish-guard.js';

// NFR2.1: alvo fixado nas duas últimas versões de Chrome, Edge e Firefox. Os números abaixo são
// um piso conservador (mais antigo que as duas últimas versões): o código gerado funciona em
// qualquer versão posterior. Suba o piso quando quiser gerar código mais enxuto.
const BROWSER_TARGETS = ['chrome140', 'edge140', 'firefox140'];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // No modo `publish` falha aqui, antes de gerar qualquer arquivo, se VITE_API_URL faltar ou
  // não for https (NFR5.5, NFR6.1).
  const apiUrl = resolveBuildApiUrl({ mode, env });

  return {
    plugins: [react(), cspPlugin(apiUrl)],
    build: { target: BROWSER_TARGETS },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.js'],
      include: ['src/**/*.test.{js,jsx}', 'build/**/*.test.js'],
      restoreMocks: true,
      // Os testes que montam o site inteiro passam dos 5 s padrão com a máquina carregada e a
      // cobertura ligada.
      testTimeout: 15000,
      coverage: {
        provider: 'v8',
        // O piso de 80% vale para todo o código; nenhum arquivo é excluído para esconder
        // falta de teste (só os próprios testes e a preparação deles).
        include: ['src/**/*.{js,jsx}', 'build/**/*.js'],
        exclude: ['**/*.test.{js,jsx}', 'src/test/**'],
        reporter: ['text', 'html'],
        thresholds: { lines: 80 },
      },
    },
  };
});
