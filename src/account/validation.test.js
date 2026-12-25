import { describe, expect, it } from 'vitest';
import {
  MESSAGES,
  NAME_MAX,
  validateEmail,
  validateLogin,
  validateName,
  validateRegister,
} from './validation.js';
import { createReturnTo } from '../app/returnTo.js';

describe('validação dos formulários', () => {
  it('campos vazios ou só com espaços apontam cada campo com seu texto', () => {
    expect(validateRegister({ name: '', email: '   ', password: '' })).toEqual({
      name: MESSAGES.name,
      email: MESSAGES.email,
      password: MESSAGES.password,
    });
    expect(validateRegister({ name: '  ', email: 'a@b.co', password: 'x' })).toEqual({
      name: 'Informe seu nome.',
    });
    expect(validateLogin({})).toEqual({
      email: 'Informe um e-mail válido.',
      password: 'Informe uma senha.',
    });
  });

  it('o nome tem no máximo 60 letras, sem contar os espaços das pontas', () => {
    expect(validateName(` ${'a'.repeat(NAME_MAX)} `)).toBeNull();
    expect(validateName('a'.repeat(NAME_MAX + 1))).toBe('O nome pode ter até 60 letras.');
  });

  it('e-mail mal formado é recusado', () => {
    for (const ruim of ['ana', 'ana@', '@exemplo.com', 'ana@exemplo', 'a na@exemplo.com']) {
      expect(validateEmail(ruim), ruim).toBe(MESSAGES.email);
    }
  });

  it('e-mail válido é aceito, mesmo com espaços nas pontas', () => {
    expect(validateEmail('ana@exemplo.com')).toBeNull();
    expect(validateEmail('  ana.silva+jb@exemplo.com.br ')).toBeNull();
  });

  it('a senha só precisa não estar vazia, sem tamanho mínimo', () => {
    expect(validateLogin({ email: 'a@b.co', password: '1' })).toEqual({});
    expect(validateLogin({ email: 'a@b.co', password: ' ' })).toEqual({});
  });
});

describe('returnTo', () => {
  it('é gravado, consumido uma vez e só aceita rotas internas', () => {
    const returnTo = createReturnTo();
    expect(returnTo.consume()).toBeNull();

    expect(returnTo.set('//outro.site/x')).toBe(false);
    expect(returnTo.set('https://outro.site')).toBe(false);
    expect(returnTo.peek()).toBeNull();

    expect(returnTo.set('/quiz?x=1')).toBe(true);
    expect(returnTo.peek()).toBe('/quiz?x=1');
    expect(returnTo.consume()).toBe('/quiz?x=1');
    expect(returnTo.consume()).toBeNull();

    returnTo.set('/biblia');
    returnTo.clear();
    expect(returnTo.peek()).toBeNull();
  });
});
