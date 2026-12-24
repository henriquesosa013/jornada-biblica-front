import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = resolve(import.meta.dirname, '..');
const arquivos = (extensao) =>
  readdirSync(src, { recursive: true })
    .map(String)
    .filter((nome) => nome.endsWith(extensao) && !nome.includes('.test.'));
const ler = (nome) => readFileSync(resolve(src, nome), 'utf8').replace(/\/\*.*?\*\//gs, '');
const tema = ler('shared/theme.css');

const tempos = (css) => [...css.matchAll(/--tempo-[\w-]+:\s*(\d+)ms/g)].map((m) => Number(m[1]));

describe('movimento calmo', () => {
  it('só a página inicial tem tempos próprios, de até 600 ms', () => {
    for (const nome of arquivos('.css').filter((n) => !n.endsWith('theme.css'))) {
      if (nome.endsWith('home.css'))
        expect(Math.max(...tempos(ler(nome)))).toBeLessThanOrEqual(600);
      else expect(tempos(ler(nome)), nome).toEqual([]);
    }
  });

  it('os tempos do tema ficam entre 120 e 200 ms', () => {
    expect(tempos(tema).length).toBeGreaterThan(0);
    for (const tempo of tempos(tema)) {
      expect(tempo).toBeGreaterThanOrEqual(120);
      expect(tempo).toBeLessThanOrEqual(200);
    }
  });

  it.each(arquivos('.css'))('%s só usa os tempos do tema e nenhuma animação contínua', (nome) => {
    const css = ler(nome);
    expect(css).not.toMatch(/@keyframes|animation|infinite|parallax/);
    for (const [, valor] of css.matchAll(/transition:\s*([^;]+);/g)) {
      expect(valor).not.toMatch(/\ball\b/);
      expect(valor).not.toMatch(/\d+m?s\b/);
      expect(valor).toMatch(/var\(--tempo-/);
    }
  });

  it('com menos movimento pedido, nada sai do lugar', () => {
    const [, depois] = tema.split('@media (prefers-reduced-motion: reduce)');
    expect(depois).toMatch(/\.btn:active\s*\{\s*transform: none;/);
    expect(depois).toMatch(/@starting-style\s*\{\s*\.surge\s*\{\s*transform: none;/);
    const [, casa] = ler('home/home.css').split('@media (prefers-reduced-motion: reduce)');
    expect(casa).toMatch(/@starting-style\s*\{[^}]*\.inicio-abaixo\s*\{\s*transform: none;/);
  });

  it('nenhuma tela usa girador nem cartão', () => {
    for (const nome of arquivos('.jsx')) {
      expect(ler(nome), nome).not.toMatch(/\bSpinner\b|\bCard\b|className="card/);
    }
  });
});
