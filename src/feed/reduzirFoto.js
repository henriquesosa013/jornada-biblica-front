const LADO_MAXIMO = 1280;
const QUALIDADE = 0.82;

/**
 * Diminui a foto antes de enviar: gasta menos internet e, por ser redesenhada, sai sem os dados
 * escondidos do arquivo (como o lugar onde foi tirada). Lança erro se o arquivo não for imagem.
 */
export async function reduzirFoto(arquivo) {
  const imagem = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height));
  const tela = document.createElement('canvas');
  tela.width = Math.max(1, Math.round(imagem.width * escala));
  tela.height = Math.max(1, Math.round(imagem.height * escala));
  const pincel = tela.getContext('2d');
  // JPG não tem transparência: sem isto, o fundo de um PNG ficaria preto.
  pincel.fillStyle = 'white';
  pincel.fillRect(0, 0, tela.width, tela.height);
  pincel.drawImage(imagem, 0, 0, tela.width, tela.height);
  imagem.close();
  const foto = await new Promise((resolve) => {
    tela.toBlob(resolve, 'image/jpeg', QUALIDADE);
  });
  if (!foto) throw new Error('O navegador não conseguiu preparar a foto.');
  return foto;
}
