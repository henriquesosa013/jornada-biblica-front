import { useId, useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';

/**
 * Campo de formulário com rótulo visível obrigatório (NFR4.3), erro ligado ao campo e anunciado,
 * e, nas senhas, o botão "Mostrar"/"Ocultar". Com `rows`, vira um campo de várias linhas.
 */
export default function CampoDeFormulario({
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  name,
  autoComplete,
  maxLength,
  inputMode,
  rows,
  inputRef,
  disabled = false,
  testId,
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  if (typeof label !== 'string' || label.trim() === '') {
    throw new Error('CampoDeFormulario exige um texto de rótulo (NFR4.3).');
  }

  const errorId = `${id}-erro`;
  const isPassword = type === 'password';
  const control = (
    <Form.Control
      {...(rows ? { as: 'textarea', rows } : { type: isPassword && visible ? 'text' : type })}
      maxLength={maxLength}
      inputMode={inputMode}
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      isInvalid={Boolean(error)}
      aria-invalid={error ? 'true' : undefined}
      aria-describedby={error ? errorId : undefined}
      autoComplete={autoComplete}
      ref={inputRef}
      disabled={disabled}
      data-testid={testId}
    />
  );
  const feedback = error ? (
    <Form.Control.Feedback
      type="invalid"
      id={errorId}
      role="alert"
      className="d-block"
      data-testid={testId ? `${testId}-erro` : undefined}
    >
      {error}
    </Form.Control.Feedback>
  ) : null;

  return (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label>{label}</Form.Label>
      {isPassword ? (
        <InputGroup hasValidation>
          {control}
          <Button
            variant="outline-secondary"
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-pressed={visible}
            aria-controls={id}
            disabled={disabled}
            data-testid={testId ? `${testId}-mostrar` : undefined}
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </Button>
          {feedback}
        </InputGroup>
      ) : (
        <>
          {control}
          {feedback}
        </>
      )}
    </Form.Group>
  );
}
