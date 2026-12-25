// Validação dos formulários de cadastro e entrada (Q1 da especificação funcional):
// nome, e-mail e senha só precisam não estar vazios; o e-mail precisa ter formato válido;
// o nome tem tamanho máximo e não há tamanho mínimo de senha. Cada função devolve o texto do erro ou `null`.

export const MESSAGES = Object.freeze({
  name: 'Informe seu nome.',
  longName: 'O nome pode ter até 60 letras.',
  email: 'Informe um e-mail válido.',
  password: 'Informe uma senha.',
});

// O mesmo limite da API.
export const NAME_MAX = 60;

// Formato simples: algo, "@", algo, ".", algo, sem espaços. A API é quem decide o resto.
const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value) {
  if (typeof value !== 'string' || value.trim() === '') return MESSAGES.name;
  return value.trim().length > NAME_MAX ? MESSAGES.longName : null;
}

export function validateEmail(value) {
  return typeof value === 'string' && EMAIL_FORMAT.test(value.trim()) ? null : MESSAGES.email;
}

// A senha não é aparada: espaços fazem parte dela.
export function validatePassword(value) {
  return typeof value === 'string' && value !== '' ? null : MESSAGES.password;
}

const VALIDATORS = {
  name: validateName,
  email: validateEmail,
  password: validatePassword,
};

/** Valida um campo pelo nome (`name`, `email` ou `password`). */
export function validateField(field, value) {
  return VALIDATORS[field](value);
}

/** Devolve só os campos com erro: `{}` quer dizer que está tudo certo. */
export function validateFields(fields, values) {
  const errors = {};
  for (const field of fields) {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

export const validateRegister = (values) => validateFields(['name', 'email', 'password'], values);
export const validateLogin = (values) => validateFields(['email', 'password'], values);
