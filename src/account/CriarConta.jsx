import { useEffect, useRef, useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useServices } from '../shared/services.jsx';
import AvisoNaTela from '../shared/ui/AvisoNaTela.jsx';
import CampoDeFormulario from '../shared/ui/CampoDeFormulario.jsx';
import EstadoDaChamada from '../shared/ui/EstadoDaChamada.jsx';
import { NAME_MAX, validateField, validateRegister } from './validation.js';

const FIELDS = ['name', 'email', 'password'];

// T2: criar conta (F2).
export default function CriarConta() {
  const { apiClient, sessionStore, returnTo } = useServices();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // 'ready' | 'loading' | 'slow' | 'error'. O "carregando" é o texto do botão, desde o clique.
  const [callState, setCallState] = useState('ready');
  const [emailInUse, setEmailInUse] = useState(false);
  // Proteção na ação contra envio duplo (NFR1.4): vale mesmo antes de o botão ser redesenhado.
  const sending = useRef(false);
  const mounted = useRef(true);
  const nameInput = useRef(null);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const inputs = { name: nameInput, email: emailInput, password: passwordInput };

  // Foco inicial no primeiro campo, só ao abrir a tela.
  useEffect(() => {
    mounted.current = true;
    nameInput.current?.focus();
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
    // Quem corrige o campo vê o erro sumir sem esperar o próximo envio.
    if (errors[field]) setError(field, validateField(field, value));
  };

  const handleBlur = (field) => () => setError(field, validateField(field, values[field]));

  async function send() {
    if (sending.current) return;
    sending.current = true;
    setSubmitting(true);
    setCallState('loading');
    setEmailInUse(false);

    const email = values.email.trim();
    const { password } = values;
    const onState = (state) => mounted.current && setCallState(state);
    const result = await apiClient.register(
      { name: values.name.trim(), email, password },
      { onState },
    );
    // Conta criada: entra com os mesmos dados, sem pedir tudo de novo.
    const login = result.ok ? await apiClient.login({ email, password }, { onState }) : null;

    sending.current = false;
    if (!mounted.current) return;
    setSubmitting(false);

    if (login?.ok) {
      sessionStore.start(login.data.token);
      navigate(returnTo.consume() ?? '/', { replace: true });
    } else if (result.ok) {
      // A conta existe, mas não deu para entrar agora: a pessoa entra pela outra tela.
      navigate('/entrar', { state: { notice: 'account-created', email } });
    } else if (result.kind === 'email-in-use') {
      setCallState('ready');
      setEmailInUse(true);
      inputs.email.current?.focus();
    } else {
      // unavailable ou unexpected: "Tentar de novo" reenvia os mesmos dados.
      setCallState('error');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (sending.current) return;
    const found = validateRegister(values);
    setErrors(found);
    const firstInvalid = FIELDS.find((field) => found[field]);
    if (firstInvalid) {
      inputs[firstInvalid].current?.focus();
      return;
    }
    send();
  }

  return (
    <div className="tela-formulario" data-testid="tela-criar-conta">
      <h1>Criar conta</h1>

      {emailInUse ? (
        <AvisoNaTela variant="error" testId="aviso-email-em-uso" className="mb-3">
          Este e-mail já tem uma conta.{' '}
          <Link to="/entrar" state={{ email: values.email.trim() }} data-testid="link-entrar-aviso">
            Entrar
          </Link>
        </AvisoNaTela>
      ) : null}

      <Form noValidate onSubmit={handleSubmit} data-testid="form-criar-conta">
        <CampoDeFormulario
          label="Nome"
          name="name"
          autoComplete="name"
          maxLength={NAME_MAX}
          value={values.name}
          onChange={handleChange('name')}
          onBlur={handleBlur('name')}
          error={errors.name}
          inputRef={nameInput}
          testId="campo-nome"
        />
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
          autoComplete="new-password"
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
          {submitting ? 'Criando conta…' : 'Criar conta'}
        </Button>
      </Form>

      <p className="mt-3 mb-0">
        Veja o que guardamos e quem vê:{' '}
        <Link to="/privacidade" className="link-toque" data-testid="link-privacidade">
          Privacidade
        </Link>
      </p>
      <p className="mb-0">
        Já tem conta?{' '}
        <Link to="/entrar" className="link-toque" data-testid="link-entrar">
          Entrar
        </Link>
      </p>
    </div>
  );
}
