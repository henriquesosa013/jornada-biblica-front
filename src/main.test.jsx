import { screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  document.body.innerHTML = '';
  vi.resetModules();
});

describe('main.jsx', () => {
  it('monta o site em #root e abre a página inicial', async () => {
    document.body.innerHTML = '<div id="root"></div>';

    await import('./main.jsx');

    expect(
      await screen.findByRole('heading', { name: 'Jornada Bíblica', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument();
  });

  it('sem o elemento #root falha com mensagem clara', async () => {
    document.body.innerHTML = '';

    await expect(import('./main.jsx')).rejects.toThrow('#root');
  });
});

describe('tema (NFR3.2)', () => {
  it('limita o contêiner a 1140 px também nas faixas xl e xxl', () => {
    const css = readFileSync(resolve(import.meta.dirname, 'shared/theme.css'), 'utf8');

    const xl = css.match(/@media \(min-width: 1200px\) \{([^@]*?)\}\s*\}/s);
    const xxl = css.match(/@media \(min-width: 1400px\) \{([^@]*?)\}\s*\}/s);
    expect(xl?.[1]).toMatch(/max-width:\s*1140px/);
    expect(xxl?.[1]).toMatch(/\.container-xxl/);
    expect(xxl?.[1]).toMatch(/max-width:\s*1140px/);
    expect(css).not.toMatch(/1320px/);
  });

  it('é importado em um único lugar (main.jsx)', () => {
    const main = readFileSync(resolve(import.meta.dirname, 'main.jsx'), 'utf8');

    expect(main.match(/theme\.css/g)).toHaveLength(1);
    expect(main).not.toMatch(/dangerouslySetInnerHTML/);
  });
});

// O jsdom não calcula contraste. Aqui o valor em vigor de cada cor sai do CSS do Bootstrap com as
// trocas do theme.css por cima, como no navegador: sem uma troca, vale a cor original e o teste cai.
describe('contraste do tema (NFR4.1)', () => {
  // Tira também o @charset e o @import, que ficariam colados no primeiro seletor (o :root do Bootstrap).
  const read = (path) =>
    readFileSync(resolve(import.meta.dirname, path), 'utf8')
      .replace(/\/\*.*?\*\//gs, '')
      .replace(/^@charset[^;]*;/, '')
      .replace(/@import[^;]*;/g, '');
  const bootstrapCss = read('../node_modules/bootstrap/dist/css/bootstrap.css');
  const themeCss = read('shared/theme.css');
  // Cada cor vem como light-dark(claro, escuro).
  const cores = Object.entries(declarationsOf(read('shared/cores.css'), ':root'))
    .map(([nome, valor]) => [nome, valor.match(/^light-dark\((#\w+), (#\w+)\)$/)])
    .filter(([, par]) => par);
  const paletas = {
    claro: Object.fromEntries(cores.map(([nome, par]) => [nome, par[1]])),
    escuro: Object.fromEntries(cores.map(([nome, par]) => [nome, par[2]])),
  };

  // Só aceita o seletor idêntico ao do Bootstrap, para a troca ter a mesma especificidade.
  function declarationsOf(css, selector) {
    const declarations = {};
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const list = selectors.split(',').map((item) => item.trim().replace(/['"]/g, ''));
      if (!list.includes(selector)) continue;
      for (const [, name, value] of body.matchAll(/([\w-]+):\s*([^;]+);/g)) {
        declarations[name] = value.replace('!important', '').trim();
      }
    }
    return declarations;
  }

  function effectiveValue(selector, name, modo) {
    const valor = {
      ...declarationsOf(bootstrapCss, selector),
      ...declarationsOf(themeCss, selector),
    }[name];
    const cor = valor?.match(/^var\((--[\w-]+)\)$/)?.[1];
    return cor ? paletas[modo][cor] : valor;
  }

  function parseColor(text) {
    const hex = text?.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1];
    if (hex) {
      const full = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
      return { rgb: full.match(/../g).map((pair) => parseInt(pair, 16)), alpha: 1 };
    }
    const parts = text
      ?.match(/^rgba?\(([\d.,\s]+)\)$/)?.[1]
      .split(',')
      .map(Number);
    if (!parts) throw new Error(`Cor que o teste não sabe ler: ${text}`);
    return { rgb: parts.slice(0, 3), alpha: parts[3] ?? 1 };
  }

  // Luminância relativa da WCAG 2.x.
  function luminance(rgb) {
    const [r, g, b] = rgb.map((channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(textColor, backgroundColor) {
    const { rgb, alpha } = parseColor(textColor);
    const background = parseColor(backgroundColor);
    if (background.alpha !== 1) throw new Error(`O fundo precisa ser opaco: ${backgroundColor}`);
    const composed = rgb.map((c, i) => c * alpha + background.rgb[i] * (1 - alpha));
    const [lighter, darker] = [luminance(composed), luminance(background.rgb)].sort(
      (a, b) => b - a,
    );
    return (lighter + 0.05) / (darker + 0.05);
  }

  const menu = '.navbar';
  const mostrar = '.btn-outline-secondary';
  const pageBackground = [':root', '--bs-body-bg'];

  it('a conta segue a WCAG', () => {
    expect(contrast('#000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrast('rgba(255, 255, 255, 0.55)', '#0a58ca')).toBeCloseTo(3.03, 2);
  });

  const principal = '.btn-primary';
  const contornado = '.btn-outline-primary';
  // [nome, texto, fundo, mínimo]: 6,5 para o que se lê; 4,5 é o mínimo da WCAG AA.
  const casos = [
    ['texto', [':root', '--bs-body-color'], pageBackground, 7],
    ['texto secundário', [':root', '--bs-secondary-color'], pageBackground, 6.5],
    ['item do menu', [menu, '--bs-navbar-color'], pageBackground, 6.5],
    ['item do menu com o mouse em cima', [menu, '--bs-navbar-hover-color'], pageBackground, 6.5],
    ['item da página atual', [menu, '--bs-navbar-active-color'], pageBackground, 7],
    ['botão contornado', [contornado, '--bs-btn-color'], pageBackground, 6.5],
    ['"Mostrar"', [mostrar, '--bs-btn-color'], pageBackground, 6.5],
    ['mensagem de erro do campo', [':root', '--bs-form-invalid-color'], pageBackground, 6.5],
    ...[principal, contornado, mostrar].flatMap((botao) =>
      ['hover', 'active', 'disabled'].map((estado) => [
        `${botao} ${estado}`,
        [botao, `--bs-btn-${estado}-color`],
        [botao, `--bs-btn-${estado}-bg`],
        4.5,
      ]),
    ),
    [
      'aviso de sucesso',
      ['.alert-success', '--bs-alert-color'],
      ['.alert-success', '--bs-alert-bg'],
      7,
    ],
    ['aviso de erro', ['.alert-danger', '--bs-alert-color'], ['.alert-danger', '--bs-alert-bg'], 7],
    ['aviso', ['.alert-info', '--bs-alert-color'], ['.alert-info', '--bs-alert-bg'], 7],
  ];

  it.each(['claro', 'escuro'].flatMap((modo) => casos.map((caso) => [modo, ...caso])))(
    'modo %s: %s',
    (modo, _nome, text, background, minimo) => {
      expect(
        contrast(effectiveValue(...text, modo), effectiveValue(...background, modo)),
      ).toBeGreaterThanOrEqual(minimo);
    },
  );

  // O terracota da paleta com branco fica em 4,49:1. Vale porque a letra do botão é grande para a
  // WCAG (pelo menos 18,66 px em negrito), que pede 3:1.
  it.each(['claro', 'escuro'])('modo %s: botão principal, com letra grande', (modo) => {
    const cores = ['--bs-btn-color', '--bs-btn-bg'].map((n) => effectiveValue(principal, n, modo));
    const { '--bs-btn-font-size': tamanho, '--bs-btn-font-weight': peso } = declarationsOf(
      themeCss,
      '.btn',
    );
    expect(contrast(...cores)).toBeGreaterThanOrEqual(4.4);
    expect(parseFloat(tamanho) * 16).toBeGreaterThanOrEqual(18.66);
    expect(Number(peso)).toBeGreaterThanOrEqual(700);
  });

  it.each(['claro', 'escuro'])('modo %s: links e estados do quiz', (modo) => {
    const cor = paletas[modo];
    for (const [texto, fundo] of [
      ['--destaque-texto', '--fundo'],
      ['--destaque-texto', '--destaque-suave'],
      ['--certo-texto', '--certo-fundo'],
      ['--certo-texto', '--fundo'],
      ['--erro-texto', '--erro-fundo'],
      ['--texto', '--neutro-forte'],
      ['--texto', '--superficie'],
      ['--texto', '--ceu'],
      ['--texto', '--destaque-suave'],
      ['--texto', '--certo-fundo'],
    ]) {
      expect(contrast(cor[texto], cor[fundo]), `${texto} em ${fundo}`).toBeGreaterThanOrEqual(6.5);
    }
    // Botão contornado sobre o céu e texto sobre o verde cheio: AA.
    expect(contrast(cor['--destaque-texto'], cor['--ceu'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(cor['--sobre-acento'], cor['--acento'])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(cor['--sobre-rodape'], cor['--colina-perto'])).toBeGreaterThanOrEqual(4.5);
    // Borda de campo e de alternativa.
    expect(contrast(cor['--contorno'], cor['--fundo'])).toBeGreaterThanOrEqual(3);
  });

  it('cores só são escritas na paleta', () => {
    for (const nome of [
      'shared/theme.css',
      'bible/bible.css',
      'bible/versiculo.css',
      'home/home.css',
      'quiz/quiz.css',
      'ranking/ranking.css',
    ]) {
      expect(read(nome), nome).not.toMatch(/#[\da-f]{3,8}\b|rgba?\(/i);
    }
  });

  it('o theme.css vem depois do CSS do Bootstrap', () => {
    const main = read('main.jsx');

    expect(main.indexOf('bootstrap.min.css')).toBeGreaterThan(-1);
    expect(main.indexOf('theme.css')).toBeGreaterThan(main.indexOf('bootstrap.min.css'));
  });
});
