const LINHAS = {
  texto: ['100%', '92%', '97%', '60%', '100%', '88%', '95%', '45%'],
  lista: ['70%', '55%', '80%', '60%', '75%', '50%'],
  grade: Array(15).fill('100%'),
};

/**
 * O formato do conteúdo que está chegando, em cinza calmo e parado. É só desenho: quem usa leitor de
 * tela ouve "Carregando…" do EstadoDaChamada.
 * @param {{ tipo: 'texto' | 'lista' | 'grade' }} props
 */
export default function Esboco({ tipo }) {
  return (
    <div className={`esboco esboco-${tipo}`} aria-hidden="true" data-testid="esboco">
      {LINHAS[tipo].map((width, indice) => (
        <span key={indice} style={{ width }} />
      ))}
    </div>
  );
}
