// Recuperação de senha. A API responde igual exista ou não a conta, e a tela também.

/** POST /password/forgot. `email-off` quando o envio não está configurado na API. */
export const pedirCodigo = (apiClient, email) =>
  apiClient.request({
    method: 'POST',
    path: '/password/forgot',
    body: { email },
    discardBody: true,
  });

/** POST /password/reset. `bad-code` quando o código está errado, vencido ou já foi usado. */
export const trocarSenha = (apiClient, { email, codigo, senha }) =>
  apiClient.request({
    method: 'POST',
    path: '/password/reset',
    body: { email, codigo, password: senha },
    discardBody: true,
  });
