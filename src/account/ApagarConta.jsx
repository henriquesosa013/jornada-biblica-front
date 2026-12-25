import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import { useAcao } from '../shared/useAcao.js';
import { apagarConta } from './perfilApi.js';
import { validatePassword } from './validation.js';

const FALHAS = {
  'bad-credentials': 'A senha não está certa.',
  limit: 'Muitas tentativas. Espere 15 minutos e tente de novo.',
};

/** Confirmação para apagar a conta: diz o que some e pede a senha. */
export default function ApagarConta({ onCancelar }) {
  const { apiClient, sessionStore } = useServices();
  const navigate = useNavigate();
  const { ocupada, falha, executar } = useAcao();
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const senhaRef = useRef(null);

  useEffect(() => senhaRef.current?.focus(), []);

  async function apagar(event) {
    event.preventDefault();
    const vazia = validatePassword(senha);
    setErro(vazia);
    if (vazia) {
      senhaRef.current?.focus();
      return;
    }
    const result = await executar('apagar', () => apagarConta(apiClient, senha));
    if (result.ok) {
      sessionStore.end('logout');
      navigate('/entrar', { replace: true, state: { notice: 'account-deleted' } });
    } else if (result.kind === 'bad-credentials') {
      setSenha('');
      senhaRef.current?.focus();
    }
  }

  return (
    <Form noValidate onSubmit={apagar} className="surge" data-testid="form-apagar-conta">
      <p>
        Somem para sempre seu nome, seus pontos, suas publicações, suas fotos, seus amigos e suas
        dúvidas. Não dá para voltar atrás.
      </p>
      {falha ? (
        <AvisoNaTela variant="error">
          {FALHAS[falha] ?? 'Não foi possível apagar. Tente de novo.'}
        </AvisoNaTela>
      ) : null}
      <CampoDeFormulario
        label="Digite sua senha para confirmar"
        name="password"
        type="password"
        autoComplete="current-password"
        value={senha}
        onChange={(event) => {
          setSenha(event.target.value);
          setErro(null);
        }}
        error={erro}
        inputRef={senhaRef}
        testId="campo-senha-apagar"
      />
      <div className="acoes">
        <Button type="submit" disabled={ocupada !== null} data-testid="apagar-conta-sim">
          {ocupada ? 'Apagando…' : 'Apagar para sempre'}
        </Button>
        <Button
          type="button"
          variant="outline-secondary"
          disabled={ocupada !== null}
          onClick={onCancelar}
          data-testid="apagar-conta-nao"
        >
          Não apagar
        </Button>
      </div>
    </Form>
  );
}
