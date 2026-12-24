// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkBuild, checkCsp, findExternalReferences, main } from './check-build.js';
import { buildCsp, cspPlugin } from './csp-plugin.js';
import { resolveBuildApiUrl } from './publish-guard.js';

const API_URL = 'https://api.exemplo.com';
const API_ORIGIN = 'https://api.exemplo.com';
const POLICY = buildCsp(API_URL);
const GOOD_HTML = `<!doctype html><html><head>
<meta http-equiv="Content-Security-Policy" content="${POLICY}">
<script type="module" crossorigin src="/assets/index-abc.js"></script>
<link rel="stylesheet" crossorigin href="/assets/index-abc.css">
</head><body><div id="root"></div></body></html>`;

// Pastas de teste ficam dentro do projeto (node_modules/.cache é ignorado pelo Git).
const scratchRoot = join(process.cwd(), 'node_modules', '.cache');
const created = [];
function makeProject({ html = GOOD_HTML, css = '.a{color:red}' } = {}) {
  mkdirSync(scratchRoot, { recursive: true });
  const cwd = mkdtempSync(join(scratchRoot, 'jb-check-build-'));
  created.push(cwd);
  mkdirSync(join(cwd, 'dist', 'assets'), { recursive: true });
  if (html !== null) writeFileSync(join(cwd, 'dist', 'index.html'), html);
  writeFileSync(join(cwd, 'dist', 'assets', 'index-abc.css'), css);
  return cwd;
}

afterEach(() => {
  while (created.length > 0) rmSync(created.pop(), { recursive: true, force: true });
});

describe('busca de referências externas (NFR5.7)', () => {
  it('acha src e href externos no HTML e url(http...) e @import no CSS', () => {
    const html = `<script src="https://cdn.exemplo.com/x.js"></script>
      <link href='//fontes.exemplo.com/a.css' rel="stylesheet">
      <img src=http://outro.exemplo/i.png>`;
    const css = `@import "https://fontes.exemplo.com/f.css";
      @import url(http://x.exemplo/y.css);
      .a { background: url("https://img.exemplo.com/a.png") }`;

    const found = findExternalReferences({ html, css });

    expect(found.map((item) => item.url)).toEqual([
      'https://cdn.exemplo.com/x.js',
      '//fontes.exemplo.com/a.css',
      'http://outro.exemplo/i.png',
      'https://fontes.exemplo.com/f.css',
      'http://x.exemplo/y.css',
      'https://img.exemplo.com/a.png',
    ]);
  });

  it('ignora data:, caminhos próprios, o namespace dos SVGs e a origem da API no HTML', () => {
    const html = `<link rel="icon" href="data:,">
      <script type="module" src="/assets/index.js"></script>
      <meta http-equiv="Content-Security-Policy" content="connect-src 'self' ${API_ORIGIN}">
      <script src="${API_ORIGIN}/sdk.js"></script>
      <a href="https://www.w3.org/">texto</a>`;
    const css = `.x { background: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg'%3e") }
      .y { background: url(/assets/a.png) }`;

    const found = findExternalReferences({ html, css }, { apiOrigin: API_ORIGIN });

    // Só o link externo comum (www.w3.org) é acusado; a API só é exceção no HTML.
    expect(found).toEqual([{ source: 'html', url: 'https://www.w3.org/' }]);
    expect(
      findExternalReferences(
        { css: `.z{background:url(${API_ORIGIN}/a.png)}` },
        { apiOrigin: API_ORIGIN },
      ),
    ).toHaveLength(1);
  });
});

describe('verificação do dist', () => {
  it('passa com um dist limpo e a política de conteúdo com a origem da API', () => {
    const cwd = makeProject();

    expect(checkBuild({ distDir: join(cwd, 'dist'), apiUrl: API_URL })).toEqual({ errors: [] });
  });

  it('entende a política com as aspas simples escritas como entidade (&#39;), como o Vite faz', () => {
    const escaped = GOOD_HTML.replaceAll("'", '&#39;');

    expect(escaped).toContain('&#39;self&#39;');
    expect(checkCsp(escaped, API_ORIGIN)).toEqual([]);
    expect(checkCsp(escaped, 'https://outra.exemplo.com')).toHaveLength(1);
  });

  it('falha com referência externa em HTML ou CSS e sem a tag da política ou sem a API nela', () => {
    expect(checkCsp('<html></html>', API_ORIGIN)).toHaveLength(1);
    expect(
      checkCsp(
        `<meta http-equiv="Content-Security-Policy" content="connect-src 'self'">`,
        API_ORIGIN,
      ),
    ).toHaveLength(1);

    const cwd = makeProject({
      html: GOOD_HTML.replace('/assets/index-abc.js', 'https://cdn.exemplo.com/x.js'),
      css: '@import url(https://fontes.exemplo.com/f.css);',
    });
    const { errors } = checkBuild({ distDir: join(cwd, 'dist'), apiUrl: API_URL });
    expect(errors).toHaveLength(2);
    expect(errors.join('\n')).toContain('https://cdn.exemplo.com/x.js');
    expect(errors.join('\n')).toContain('https://fontes.exemplo.com/f.css');
  });

  it('falha se não conseguir ler o dist', () => {
    const cwd = makeProject({ html: null });

    const { errors } = checkBuild({ distDir: join(cwd, 'dist'), apiUrl: API_URL });

    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Não foi possível ler');
  });

  it('o comando devolve 0 quando passa e 1 quando falha, dizendo o motivo', () => {
    const log = { log: vi.fn(), error: vi.fn() };
    const env = { VITE_API_URL: API_URL };

    expect(main({ cwd: makeProject(), env, log })).toBe(0);
    expect(log.log).toHaveBeenCalledTimes(1);

    const bad = makeProject({
      html: GOOD_HTML.replace('/assets/index-abc.js', 'http://x.exemplo/a.js'),
    });
    expect(main({ cwd: bad, env, log })).toBe(1);
    expect(log.error.mock.calls.flat().join('\n')).toContain('http://x.exemplo/a.js');

    log.error.mockClear();
    expect(
      main({
        cwd: makeProject(),
        env: { VITE_API_URL: 'http://api.exemplo.com' },
        mode: 'publish',
        log,
      }),
    ).toBe(1);
    expect(log.error.mock.calls.flat().join('\n')).toContain('https://');
  });
});

describe('guarda de publicação (NFR5.5, NFR6.1)', () => {
  it('no modo de publicação falha sem a variável e sem https, com mensagens claras', () => {
    expect(() => resolveBuildApiUrl({ mode: 'publish', env: {} })).toThrow(
      'VITE_API_URL não foi definida',
    );
    expect(() =>
      resolveBuildApiUrl({ mode: 'publish', env: { VITE_API_URL: 'http://api.exemplo.com' } }),
    ).toThrow('VITE_API_URL precisa começar com https:// na publicação');
    expect(() =>
      resolveBuildApiUrl({ mode: 'publish', env: { VITE_API_URL: 'http://localhost:3000' } }),
    ).toThrow('https://');
  });

  it('aceita https na publicação e http://localhost no modo local, com ou sem a variável', () => {
    expect(
      resolveBuildApiUrl({ mode: 'publish', env: { VITE_API_URL: 'https://api.exemplo.com/' } }),
    ).toBe('https://api.exemplo.com');
    expect(
      resolveBuildApiUrl({ mode: 'local', env: { VITE_API_URL: 'http://localhost:3000' } }),
    ).toBe('http://localhost:3000');
    expect(resolveBuildApiUrl({ mode: 'local', env: {} })).toBe('http://localhost:3000');
  });
});

describe('plugin da política de conteúdo (NFR5.7)', () => {
  it('só age na construção e injeta a política com a origem da API', () => {
    const plugin = cspPlugin('https://api.exemplo.com/v1');

    expect(plugin.apply).toBe('build');
    const [tag] = plugin.transformIndexHtml();
    expect(tag).toMatchObject({ tag: 'meta', injectTo: 'head-prepend' });
    expect(tag.attrs['http-equiv']).toBe('Content-Security-Policy');
    const policy = tag.attrs.content;
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("script-src 'self'");
    expect(policy).toContain("connect-src 'self' https://api.exemplo.com;");
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toContain('/v1');
    expect(policy).not.toContain('unsafe-inline');
  });
});
