import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { validateField, validateLogin } from './validation.js';

const FIELDS = ['email', 'password'];

// Avisos que chegam pela navegação (estado da rota): vindo do cadastro ou de acesso expirado.
const NOTICES = {
  'account-created': { variant: 'success', text: 'Conta criada. Entre para continuar.' },
  'account-deleted': { variant: 'success', text: 'Sua conta foi apagada.' },
  expired: { variant: 'info', text: 'Seu acesso expirou. Entre de novo para continuar.' },
};

// T3: entrar (F3).
export default function Entrar() {
  const { apiClient, sessionStore, returnTo } = useServices();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = NOTICES[location.state?.notice];
  const [values, setValues] = useState({
    email: typeof location.state?.email === 'string' ? location.state.email : '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // 'ready' | 'loading' | 'slow' | 'error'. O "carregando" é o texto do botão, desde o clique.
  const [callState, setCallState] = useState('ready');
  const [badCredentials, setBadCredentials] = useState(false);
  const [suspended, setSuspended] = useState(false);
  const [blocked, setBlocked] = useState(false);
  // Proteção na ação contra envio duplo (NFR1.4): vale mesmo antes de o botão ser redesenhado.
  const sending = useRef(false);
  const mounted = useRef(true);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const inputs = { email: emailInput, password: passwordInput };

  // Foco inicial no primeiro campo, só ao abrir a tela.
  useEffect(() => {
    mounted.current = true;
    emailInput.current?.focus();
    return () => {
      mounted.current = false;
    };
  }, []);

  function setError(field, error) {
    setErrors((current) => {
      const next = { ...current };
      if (error) next[field] = error;
      else delete next[field];
      return next;
    });
  }

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setError(field, validateField(field, value));
  };

  const handleBlur = (field) => () => setError(field, validateField(field, values[field]));

  async function send() {
    if (sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setCallState('loading');
    setBadCredentials(false);
    setSuspended(false);
    setBlocked(false);

    const result = await apiClient.login(
      { email: values.email.trim(), password: values.password },
      { onState: (state) => mounted.current && setCallState(state) },
    );

    sending.current = false;
    if (!mounted.current) return;
    setSubmitting(false);

    if (result.ok) {
      sessionStore.start(result.data.token);
      // Volta à tela que a pessoa tentava abrir; sem ela, a página inicial já com sessão.
      navigate(returnTo.consume() ?? '/', { replace: true });
    } else if (result.kind === 'bad-credentials') {
      // Não diz qual dos dois está errado; mantém o e-mail e limpa a senha (NFR5.1).
      setCallState('ready');
      setBadCredentials(true);
      setValues((current) => ({ ...current, password: '' }));
      passwordInput.current?.focus();
    } else if (result.kind === 'suspended') {
      setCallState('ready');
      setSuspended(true);
    } else if (result.kind === 'limit') {
      setCallState('ready');
      setBlocked(true);
    } else {
      // unavailable ou unexpected: "Tentar de novo" reenvia os mesmos dados.
      setCallState('error');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (sending.current) return;
    const found = validateLogin(values);
    setErrors(found);
    const firstInvalid = FIELDS.find((field) => found[field]);
    if (firstInvalid) {
      inputs[firstInvalid].current?.focus();
      return;
    }
    send();
  }

  return (
    <div className="tela-formulario" data-testid="tela-entrar">
      <h1>Entrar</h1>

      {notice && !badCredentials && !suspended && !blocked ? (
        <AvisoNaTela variant={notice.variant} testId="aviso-da-tela" className="mb-3">
          {notice.text}
        </AvisoNaTela>
      ) : null}
      {badCredentials ? (
        <AvisoNaTela variant="error" testId="aviso-credenciais" className="mb-3">
          E-mail ou senha incorretos.
        </AvisoNaTela>
      ) : null}

      {suspended ? (
        <AvisoNaTela variant="error" testId="aviso-suspensa" className="mb-3">
          Esta conta está suspensa. Fale com quem administra o site.
        </AvisoNaTela>
      ) : null}

      {blocked ? (
        <AvisoNaTela variant="error" testId="aviso-muitas-tentativas" className="mb-3">
          Muitas tentativas. Para proteger a conta, espere 15 minutos e tente de novo.
        </AvisoNaTela>
      ) : null}

      <Form noValidate onSubmit={handleSubmit} data-testid="form-entrar">
        <CampoDeFormulario
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange('email')}
          onBlur={handleBlur('email')}
          error={errors.email}
          inputRef={emailInput}
          testId="campo-email"
        />
        <CampoDeFormulario
          label="Senha"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange('password')}
          onBlur={handleBlur('password')}
          error={errors.password}
          inputRef={passwordInput}
          testId="campo-senha"
        />

        <div className="mb-3">
          <EstadoDaChamada state={callState === 'loading' ? 'ready' : callState} onRetry={send} />
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-100"
          disabled={submitting}
          data-testid="enviar"
        >
          {submitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </Form>

      <p className="mt-3 mb-0">
        Ainda não tem conta?{' '}
        <Link to="/criar-conta" className="link-toque" data-testid="link-criar-conta">
          Criar conta
        </Link>
      </p>
    </div>
  );
}
