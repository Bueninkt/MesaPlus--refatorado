import { AppError } from '../../../utils/errors';
import { unmaskDigits } from '../../../utils/masks';
import { httpClient } from '../../httpClient';

const REGISTER_ENDPOINT_BY_TIPO = {
  usuario: '/usuarios',
  empresa: '/empresas',
  ong: '/ongs',
};

function normalizeRole(tipo) {
  return tipo === 'pessoa' ? 'usuario' : tipo;
}

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export async function login(credentials = {}) {
  return httpClient.post(
    '/auth/login',
    {
      email: normalizeEmail(credentials.email),
      senha: String(credentials.senha ?? ''),
      tipo: normalizeRole(credentials.tipo),
    },
    { skipAuth: true, skipUnauthorizedEvent: true }
  );
}

export async function logout() {
  try {
    const response = await httpClient.post('/auth/logout', undefined, {
      skipUnauthorizedEvent: true,
    });
    return response ?? { ok: true };
  } catch {
    return { ok: true };
  }
}

export async function register(tipo, payload = {}) {
  const role = normalizeRole(tipo);
  const endpoint = REGISTER_ENDPOINT_BY_TIPO[role];
  if (!endpoint) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Tipo de cadastro inválido.',
    });
  }

  const body = {
    nome: String(payload.nome ?? '').trim(),
    email: normalizeEmail(payload.email),
    senha: String(payload.senha ?? ''),
    telefone: unmaskDigits(payload.telefone),
  };

  if (role === 'usuario') {
    body.cpf = unmaskDigits(payload.cpf);
  } else if (role === 'empresa') {
    body.cnpjMei = unmaskDigits(payload.cnpjMei);
    body.endereco = String(payload.endereco ?? '').trim();
  }

  return httpClient.post(endpoint, body, {
    skipAuth: true,
    skipUnauthorizedEvent: true,
  });
}

/**
 * POST /auth/recuperar-senha/enviar-codigo
 * @returns {Promise<{ sent: boolean, expiresInMinutes: number }>}
 */
export async function requestPasswordReset({ email, tipo } = {}) {
  return httpClient.post(
    '/auth/recuperar-senha/enviar-codigo',
    {
      email: normalizeEmail(email),
      tipo: normalizeRole(tipo),
    },
    { skipAuth: true, skipUnauthorizedEvent: true }
  );
}

/**
 * POST /auth/recuperar-senha/validar-codigo
 * @returns {Promise<{ verified: boolean, resetToken: string }>}
 */
export async function verifyResetCode({ email, tipo, codigo } = {}) {
  return httpClient.post(
    '/auth/recuperar-senha/validar-codigo',
    {
      email: normalizeEmail(email),
      tipo: normalizeRole(tipo),
      codigo: String(codigo ?? '').trim(),
    },
    { skipAuth: true, skipUnauthorizedEvent: true }
  );
}

/**
 * PUT /auth/recuperar-senha/redefinir
 * Autorizado por resetToken (fluxo público) ou pelo Bearer da sessão (fluxo autenticado).
 * @returns {Promise<{ updated: boolean }>}
 */
export async function resetPassword({ email, tipo, novaSenha, resetToken, userId } = {}) {
  const isPublicReset = Boolean(resetToken);
  const body = {
    tipo: normalizeRole(tipo),
    novaSenha: String(novaSenha ?? ''),
  };

  if (email !== undefined && email !== null && String(email).trim()) {
    body.email = normalizeEmail(email);
  }
  if (resetToken) {
    body.resetToken = String(resetToken).trim();
  }
  if (userId !== undefined && userId !== null) {
    body.userId = Number(userId);
  }

  return httpClient.put('/auth/recuperar-senha/redefinir', body, {
    skipAuth: isPublicReset,
    skipUnauthorizedEvent: isPublicReset,
  });
}
