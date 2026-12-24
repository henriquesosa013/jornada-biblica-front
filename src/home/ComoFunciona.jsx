const PASSOS = [
  { titulo: 'Leia', texto: 'Escolha um livro e leia no seu ritmo. Não precisa de conta.' },
  { titulo: 'Responda', texto: 'Crie sua conta e jogue rodadas de 3 perguntas.' },
  { titulo: 'Suba no ranking', texto: 'Cada resposta certa vale 1 ponto.' },
];

/** "Como funciona", para quem ainda não entrou. */
export default function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como" data-testid="inicio-como">
      <h2 id="titulo-como">Como funciona</h2>
      <ol className="inicio-passos">
        {PASSOS.map(({ titulo, texto }, indice) => (
          <li key={titulo}>
            <span className="inicio-passo-numero" aria-hidden="true">
              {indice + 1}
            </span>
            <h3>{titulo}</h3>
            <p className="mb-0">{texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
