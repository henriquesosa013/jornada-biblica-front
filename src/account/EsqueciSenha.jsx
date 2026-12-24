import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import { useAcao } from '../shared/useAcao.js';
import { pedirCodigo, trocarSenha } from './senhaApi.js';
import { validateEmail, validatePassword } from './validation.js';

const FALHAS = {
  'bad-code': 'Código errado ou vencido. Confira o e-mail ou peça outro código.',
  'email-off': 'O envio de e-mail não está funcionando agora. Tente mais tarde.',
};
const falhaDe = (kind) => FALHAS[kind] ?? 'Não foi possível falar com o servidor. Tente de novo.';

function PedirCodigo({ email, onEmail, onPedido }) {
  const { apiClient } = useServices();
  const { ocupada, falha, executar } = useAcao();
  const [erro, setErro] = useState(null);
  const campoRef = useRef(null);

  useEffect(() => campoRef.current?.focus(), []);

  async function enviar(event) {
    event.preventDefault();
    const encontrado = validateEmail(email);
    setErro(encontrado);
    if (encontrado) {
      campoRef.current?.focus();
      return;
    }
    const result = await executar('pedir', () => pedirCodigo(apiClient, email.trim()));
    if (result.ok) onPedido();
  }

  return (
    <Form noValidate onSubmit={enviar}>
      <p>Informe o e-mail da sua conta. Vamos enviar um código para você criar uma senha nova.</p>
      <CampoDeFormulario
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => {
          onEmail(event.target.value);
          setErro(null);
        }}
        error={erro}
        inputRef={campoRef}
        disabled={ocupada !== null}
        testId="campo-email"
      />
      {falha ? <AvisoNaTela variant="error">{falhaDe(falha)}</AvisoNaTela> : null}
      <Button
        type="submit"
        className="w-100"
        disabled={ocupada !== null}
        data-testid="pedir-codigo"
      >
        {ocupada ? 'Enviando…' : 'Enviar código'}
      </Button>
    </Form>
  );
}

function NovaSenha({ email, onOutroCodigo }) {
  const { apiClient } = useServices();
  const navigate = useNavigate();
  const { ocupada, falha, executar } = useAcao();
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState({});
  const codigoRef = useRef(null);
  const senhaRef = useRef(null);

  useEffect(() => codigoRef.current?.focus(), []);

  async function enviar(event) {
    event.preventDefault();
    const encontrados = {
      codigo: codigo.length === 6 ? null : 'O código tem 6 números.',
      senha: senha.trim() === '' ? validatePassword('') : null,
    };
    setErros(encontrados);
    if (encontrados.codigo) return codigoRef.current?.focus();
    if (encontrados.senha) return senhaRef.current?.focus();
    const result = await executar('trocar', () =>
      trocarSenha(apiClient, { email: email.trim(), codigo, senha }),
    );
    if (result.ok) {
      return navigate('/entrar', {
        replace: true,
        state: { notice: 'password-changed', email: email.trim() },
      });
    }
    return codigoRef.current?.focus();
  }

  return (
    <>
      <AvisoNaTela variant="info">
        Se houver uma conta com <span className="text-break">{email.trim()}</span>, o código chega
        em alguns minutos. Olhe também a caixa de spam.
      </AvisoNaTela>
      <Form noValidate onSubmit={enviar}>
        <CampoDeFormulario
          label="Código de 6 números"
          name="codigo"
          autoComplete="one-time-code"
          inputMode="numeric"
          value={codigo}
          onChange={(event) => {
            // Quem cola "123 456" também acerta.
            setCodigo(event.target.value.replace(/\D/g, '').slice(0, 6));
            setErros((atuais) => ({ ...atuais, codigo: null }));
          }}
          error={erros.codigo}
          inputRef={codigoRef}
          testId="campo-codigo"
        />
        <CampoDeFormulario
          label="Senha nova"
          name="password"
          type="password"
          autoComplete="new-password"
          value={senha}
          onChange={(event) => {
            setSenha(event.target.value);
            setErros((atuais) => ({ ...atuais, senha: null }));
          }}
          error={erros.senha}
          inputRef={senhaRef}
          testId="campo-senha"
        />
        {falha ? <AvisoNaTela variant="error">{falhaDe(falha)}</AvisoNaTela> : null}
        <Button
          type="submit"
          className="w-100"
          disabled={ocupada !== null}
          data-testid="trocar-senha"
        >
          {ocupada ? 'Trocando…' : 'Trocar a senha'}
        </Button>
      </Form>
      <p className="mt-3 mb-0">
        Não chegou? Espere 1 minuto e{' '}
        <button
          type="button"
          className="botao-texto"
          onClick={onOutroCodigo}
          data-testid="outro-codigo"
        >
          peça outro código
        </button>
      </p>
    </>
  );
}

/** Esqueci minha senha: pede o código por e-mail e depois troca a senha. */
export default function EsqueciSenha() {
  const location = useLocation();
  const [email, setEmail] = useState(
    typeof location.state?.email === 'string' ? location.state.email : '',
  );
  const [pedido, setPedido] = useState(false);

  return (
    <div className="tela-formulario" data-testid="tela-esqueci-senha">
      <h1>Esqueci minha senha</h1>
      {pedido ? (
        <NovaSenha email={email} onOutroCodigo={() => setPedido(false)} />
      ) : (
        <PedirCodigo email={email} onEmail={setEmail} onPedido={() => setPedido(true)} />
      )}
      <p className="mt-3 mb-0">
        <Link to="/entrar" className="link-toque">
          Voltar para Entrar
        </Link>
      </p>
    </div>
  );
}
