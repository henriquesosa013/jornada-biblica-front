import { afterEach, describe, expect, it, vi } from 'vitest';
import { reduzirFoto } from './reduzirFoto.js';

afterEach(() => vi.unstubAllGlobals());

function preparar({ width, height, saida = new Blob(['x']) }) {
  const pincel = { fillRect: vi.fn(), drawImage: vi.fn() };
  const imagem = { width, height, close: vi.fn() };
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => imagem),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(pincel);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((pronto) => pronto(saida));
  return { pincel, imagem };
}

describe('reduzirFoto', () => {
  it('reduz o lado maior para 1280 e mantém a proporção', async () => {
    const { pincel, imagem } = preparar({ width: 4000, height: 3000 });
    await reduzirFoto(new Blob());
    expect(pincel.drawImage).toHaveBeenCalledWith(imagem, 0, 0, 1280, 960);
  });

  it('não aumenta foto pequena', async () => {
    const { pincel, imagem } = preparar({ width: 300, height: 200 });
    await reduzirFoto(new Blob());
    expect(pincel.drawImage).toHaveBeenCalledWith(imagem, 0, 0, 300, 200);
  });

  it('avisa quando o navegador não consegue gerar a foto', async () => {
    preparar({ width: 10, height: 10, saida: null });
    await expect(reduzirFoto(new Blob())).rejects.toThrow();
  });
});
