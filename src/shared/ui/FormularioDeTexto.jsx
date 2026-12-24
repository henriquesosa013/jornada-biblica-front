import { useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useAcao } from '../useAcao.js';
import AvisoNaTela from './AvisoNaTela.jsx';
import CampoDeFormulario from './CampoDeFormulario.jsx';

/**
 * Formulário só de textos obrigatórios. `onEnviar(valores)` devolve o formato do ApiClient; no
 * sucesso os campos ficam vazios e `sucesso` aparece.
 * @param {{campos: {nome: string, label: string, erro: string, rows?: number, maxLength: number}[]}} props
 */
export default function FormularioDeTexto({ campos, botao, enviando, sucesso, onEnviar, testId }) {
  const vazio = Object.fromEntries(campos.map(({ nome }) => [nome, '']));
  const { ocupada, falha, executar } = useAcao();
  const [valores, setValores] = useState(vazio);
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState(false);
  const formRef = useRef(null);

  function mudar(nome, valor) {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setErros((atuais) => ({ ...atuais, [nome]: null }));
    setEnviado(false);
  }

  async function enviar(event) {
    event.preventDefault();
    const limpos = Object.fromEntries(campos.map(({ nome }) => [nome, valores[nome].trim()]));
    const faltando = campos.filter(({ nome }) => limpos[nome] === '');
    setErros(Object.fromEntries(faltando.map(({ nome, erro }) => [nome, erro])));
    setEnviado(false);
    if (faltando.length > 0) {
      formRef.current.elements[faltando[0].nome].focus();
      return;
    }
    const result = await executar('enviar', () => onEnviar(limpos));
    if (!result.ok) return;
    setValores(vazio);
    setEnviado(true);
  }

  return (
    <Form ref={formRef} noValidate onSubmit={enviar} data-testid={testId}>
      {campos.map(({ nome, label, rows, maxLength }) => (
        <CampoDeFormulario
          key={nome}
          label={label}
          name={nome}
          rows={rows}
          maxLength={maxLength}
          autoComplete="off"
          value={valores[nome]}
          onChange={(event) => mudar(nome, event.target.value)}
          error={erros[nome]}
          disabled={ocupada !== null}
          testId={`${testId}-${nome}`}
        />
      ))}
      {falha ? (
        <AvisoNaTela variant="error">Não foi possível enviar. Tente de novo.</AvisoNaTela>
      ) : null}
      {enviado ? <AvisoNaTela variant="success">{sucesso}</AvisoNaTela> : null}
      <Button type="submit" disabled={ocupada !== null} data-testid={`${testId}-enviar`}>
        {ocupada ? enviando : botao}
      </Button>
    </Form>
  );
}
