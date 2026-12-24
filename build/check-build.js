// Verificação do que foi construído (passo `check:build` do `npm run verify`; NFR5.5, NFR5.7):
//  1. nenhuma referência carregável fora da origem em `dist/` (só a origem da API é permitida
//     no index.html);
//  2. o index.html traz a tag da política de conteúdo e o `connect-src` dela contém a origem da API.
// Busca só referências carregáveis (atributos `src` e `href`, `@import` e `url(...)` no CSS), e
// não qualquer texto `http://`: o CSS do Bootstrap embute SVGs com o namespace
// `http://www.w3.org/2000/svg`, que não é um recurso carregado (cicd-pipeline.md, "Correção do
// NFR5.7").
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import { LOCAL_BUILD_MODE } from '../src/shared/config.js';
import { resolveBuildApiUrl } from './publish-guard.js';

const EXTERNAL_URL = /^(?:https?:)?\/\//i;

const ENTITIES = { '&#39;': "'", '&#x27;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' };

function decodeEntities(text) {
  return text
    .replace(/&(?:#39|#x27|quot|lt|gt);/gi, (entity) => ENTITIES[entity.toLowerCase()])
    .replace(/&amp;/gi, '&');
}

function originOf(url) {
  try {
    return new URL(url, 'http://invalido.local').origin;
  } catch {
    return null;
  }
}

/**
 * Procura referências carregáveis fora da origem.
 * @param {{html?: string, css?: string}} sources conteúdo do index.html e do CSS gerado
 * @param {{apiOrigin?: string}} [options] origem da API: única exceção, e só no HTML
 * @returns {{source: 'html' | 'css', url: string}[]}
 */
export function findExternalReferences({ html = '', css = '' }, { apiOrigin } = {}) {
  const found = [];

  const attribute = /\b(?:src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/gi;
  for (const match of html.matchAll(attribute)) {
    const url = (match[1] ?? match[2] ?? match[3] ?? '').trim();
    if (!EXTERNAL_URL.test(url)) continue;
    if (apiOrigin && originOf(url) === apiOrigin) continue;
    found.push({ source: 'html', url });
  }

  const cssImport = /@import\s+(?:url\(\s*)?["']?([^"')\s;]+)/gi;
  const cssUrl = /url\(\s*["']?([^"')\s]+)/gi;
  // `@import url(...)` casa nos dois padrões: cada endereço entra uma vez só.
  const seen = new Set();
  for (const pattern of [cssImport, cssUrl]) {
    for (const match of css.matchAll(pattern)) {
      if (EXTERNAL_URL.test(match[1]) && !seen.has(match[1])) {
        seen.add(match[1]);
        found.push({ source: 'css', url: match[1] });
      }
    }
  }
  return found;
}

/**
 * Confere a tag da política de conteúdo do index.html.
 * @returns {string[]} problemas encontrados (vazio se estiver tudo certo)
 */
export function checkCsp(html, apiOrigin) {
  const tag = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i);
  if (!tag) return ['O index.html gerado não traz a tag da política de conteúdo (CSP).'];
  const content = tag[0].match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
  // O Vite escreve as aspas simples do atributo como `&#39;`: o navegador as decodifica, e a
  // verificação também (senão o `;` da entidade quebraria a divisão das diretivas).
  const policy = decodeEntities(content ? (content[1] ?? content[2]) : '');
  const connect = policy
    .split(';')
    .map((directive) => directive.trim().split(/\s+/))
    .find(([name]) => name === 'connect-src');
  if (!connect || !connect.includes(apiOrigin)) {
    return [`O connect-src da política de conteúdo não contém a origem da API (${apiOrigin}).`];
  }
  return [];
}

function listCssFiles(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Examina `dist/`.
 * @returns {{errors: string[]}}
 */
export function checkBuild({ distDir, apiUrl }) {
  const errors = [];
  const apiOrigin = new URL(apiUrl).origin;

  let html;
  let cssFiles;
  try {
    html = readFileSync(join(distDir, 'index.html'), 'utf8');
    cssFiles = listCssFiles(distDir);
  } catch (error) {
    return { errors: [`Não foi possível ler ${distDir}: ${error.message}`] };
  }

  for (const reference of findExternalReferences({ html }, { apiOrigin })) {
    errors.push(`Referência externa no index.html: ${reference.url}`);
  }
  for (const file of cssFiles) {
    for (const reference of findExternalReferences({ css: readFileSync(file, 'utf8') })) {
      errors.push(`Referência externa em ${file}: ${reference.url}`);
    }
  }
  errors.push(...checkCsp(html, apiOrigin));
  return { errors };
}

/**
 * Roda a verificação e escreve o resultado.
 * @returns {number} código de saída (0 se passou)
 */
export function main({
  cwd = process.cwd(),
  mode = LOCAL_BUILD_MODE,
  env = loadEnv(mode, cwd, 'VITE_'),
  log = console,
} = {}) {
  let apiUrl;
  try {
    apiUrl = resolveBuildApiUrl({ mode, env });
  } catch (error) {
    log.error(`check:build: ${error.message}`);
    return 1;
  }
  const { errors } = checkBuild({ distDir: join(cwd, 'dist'), apiUrl });
  if (errors.length > 0) {
    log.error('check:build: a construção não passou na verificação:');
    for (const error of errors) log.error(` - ${error}`);
    return 1;
  }
  log.log('check:build: sem referências externas; política de conteúdo presente e com a API.');
  return 0;
}

// Roda só quando chamado como comando (`node build/check-build.js [modo]`), não quando importado.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main({ mode: process.argv[2] ?? LOCAL_BUILD_MODE });
}
