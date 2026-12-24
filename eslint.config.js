import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';

export default [
  { ignores: ['dist/', 'coverage/', 'node_modules/', 'aidlc/', '.claude/', '.githooks/'] },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      // NFR5.6: nada que vem da API entra na tela como HTML bruto.
      'react/no-danger': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'NFR5.6: não insira HTML bruto; mostre o conteúdo como texto.',
        },
      ],
      // O projeto é JavaScript puro, sem PropTypes.
      'react/prop-types': 'off',
    },
  },
  {
    // Arquivos que rodam no Node (configuração e verificações de construção).
    files: ['vite.config.js', 'eslint.config.js', 'build/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    // Testes rodam no jsdom, mas leem arquivos e variáveis do Node.
    files: ['**/*.test.{js,jsx}', 'src/test/**/*.{js,jsx}', 'build/**/*.test.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  prettier,
];
