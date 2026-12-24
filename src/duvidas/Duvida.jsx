import { quando } from '../shared/datas.js';

/** Uma dúvida na lista. `children` aparece no lugar de "Esperando resposta". */
export default function Duvida({ duvida, autor, children }) {
  return (
    <li data-testid="duvida">
      <h3 className="text-break">{duvida.titulo}</h3>
      <p className="nota">
        {autor ? `${duvida.autor}, ` : ''}
        {quando(duvida.data)}
      </p>
      <p className="texto-livre">{duvida.texto}</p>
      {duvida.resposta ? (
        <div className="resposta">
          <strong>Resposta</strong>
          <p className="texto-livre">{duvida.resposta}</p>
        </div>
      ) : (
        (children ?? <p className="nota">Esperando resposta.</p>)
      )}
    </li>
  );
}
