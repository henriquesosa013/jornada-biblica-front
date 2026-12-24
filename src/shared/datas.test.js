import { expect, it } from 'vitest';
import { falta, quando } from './datas.js';

const agora = new Date(2026, 2, 10, 15, 0);

it('quando', () => {
  expect(quando(new Date(2026, 2, 10, 14, 5), agora)).toBe('hoje às 14:05');
  expect(quando(new Date(2026, 2, 9, 23, 30), agora)).toBe('ontem às 23:30');
  expect(quando(new Date(2026, 2, 3), agora)).toBe('3 de março de 2026');
  expect(quando('x', agora)).toBe('');
});

it('falta', () => {
  const daqui = (horas) => falta(new Date(agora.getTime() + horas * 3600000), agora);
  expect([71, 25, 5, 1, 0.5].map(daqui)).toEqual([
    '2 dias',
    '1 dia',
    '5 horas',
    '1 hora',
    'menos de 1 hora',
  ]);
});
