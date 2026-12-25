import { useEffect, useId, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import { useAcao } from '../shared/useAcao.js';
import { publicar } from './feedApi.js';
import { reduzirFoto } from './reduzirFoto.js';

const FALHAS = {
  limit: 'Você já publicou 10 vezes hoje. Volte amanhã para publicar mais.',
  'photo-limit': 'Você já enviou 5 fotos hoje. Tire a foto para publicar só o texto.',
};

/** Formulário de uma nova publicação, com foto opcional. */
export default function Publicar({ onPublicado }) {
  const { apiClient } = useServices();
  const { ocupada, falha, executar } = useAcao();
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState(null);
  const [foto, setFoto] = useState(null); // {arquivo, previa}
  const [erroFoto, setErroFoto] = useState(false);
  const [publicado, setPublicado] = useState(false);
  const fotoId = useId();
  const textoRef = useRef(null);
  const arquivoRef = useRef(null);

  // A prévia ocupa memória do navegador até ser liberada.
  useEffect(() => () => foto && URL.revokeObjectURL(foto.previa), [foto]);

  async function escolherFoto(event) {
    const [original] = event.target.files;
    event.target.value = ''; // permite escolher o mesmo arquivo outra vez
    if (!original) return;
    setErroFoto(false);
    try {
      const arquivo = await reduzirFoto(original);
      setFoto({ arquivo, previa: URL.createObjectURL(arquivo) });
    } catch {
      setFoto(null);
      setErroFoto(true);
    }
  }

  async function enviar(event) {
    event.preventDefault();
    setPublicado(false);
    if (texto.trim() === '') {
      setErro('Escreva alguma coisa para publicar.');
      textoRef.current?.focus();
      return;
    }
    const result = await executar('publicar', () =>
      publicar(apiClient, { texto: texto.trim(), foto: foto?.arquivo }),
    );
    if (!result.ok) return;
    setTexto('');
    setFoto(null);
    setPublicado(true);
    onPublicado();
  }

  return (
    <Form noValidate onSubmit={enviar} className="bloco" data-testid="form-publicar">
      <CampoDeFormulario
        label="O que você quer compartilhar?"
        name="texto"
        rows={3}
        maxLength={1000}
        value={texto}
        onChange={(event) => {
          setTexto(event.target.value);
          setErro(null);
          setPublicado(false);
        }}
        error={erro}
        inputRef={textoRef}
        disabled={ocupada !== null}
        testId="campo-publicacao"
      />
      {foto ? (
        <figure className="previa">
          <img src={foto.previa} alt="Foto escolhida" />
          <Button
            type="button"
            variant="outline-secondary"
            disabled={ocupada !== null}
            onClick={() => {
              setFoto(null);
              arquivoRef.current?.focus();
            }}
            data-testid="tirar-foto"
          >
            Tirar a foto
          </Button>
        </figure>
      ) : null}
      {erroFoto ? (
        <AvisoNaTela variant="error">
          Não foi possível abrir essa foto. Tente outra, em JPG ou PNG.
        </AvisoNaTela>
      ) : null}
      {falha ? (
        <AvisoNaTela variant="error">
          {FALHAS[falha] ?? 'Não foi possível publicar. Tente de novo.'}
        </AvisoNaTela>
      ) : null}
      {publicado ? <AvisoNaTela variant="success">Publicado.</AvisoNaTela> : null}
      <div className="acoes">
        <Button type="submit" disabled={ocupada !== null} data-testid="publicar">
          {ocupada ? 'Publicando…' : 'Publicar'}
        </Button>
        <input
          ref={arquivoRef}
          id={fotoId}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={escolherFoto}
          disabled={ocupada !== null}
          data-testid="escolher-foto"
        />
        <label htmlFor={fotoId} className="btn btn-outline-secondary">
          {foto ? 'Trocar a foto' : 'Colocar foto'}
        </label>
      </div>
      <p className="nota">
        Todas as pessoas com conta podem ver. Até 10 publicações e 5 fotos por dia.
      </p>
    </Form>
  );
}
