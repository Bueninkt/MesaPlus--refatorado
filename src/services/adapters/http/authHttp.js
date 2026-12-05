import { httpClient } from '../../httpClient';

function normalizeRole(tipo) {
  return tipo === 'pessoa' ? 'usuario' : tipo;
}

export async function login(credentials) {
  return httpClient.post('/auth/login', {
    ...credentials,
    tipo: normalizeRole(credentials?.tipo),
  });
}

export async function logout() {
  try {
    return await httpClient.post('/auth/logout');
  } catch {
    return { ok: true };
  }
}

/**
 * POST /auth/recuperar-senha/enviar-codigo
 * @returns {Promise<{ sent: boolean, expiresInMinutes: number }>}
 */
export async function requestPasswordReset({ email, tipo } = {}) {
  return httpClient.post('/auth/recuperar-senha/enviar-codigo', {
    email: String(email ?? '').trim(),
    tipo: normalizeRole(tipo),
  });
}

/**
 * POST /auth/recuperar-senha/validar-codigo
 * @returns {Promise<{ verified: boolean, resetToken: string }>}
 */
export async function verifyResetCode({ email, tipo, codigo } = {}) {
  return httpClient.post('/auth/recuperar-senha/validar-codigo', {
    email: String(email ?? '').trim(),
    tipo: normalizeRole(tipo),
    codigo: String(codigo ?? '').trim(),
  });
}

/**
 * PUT /auth/recuperar-senha/redefinir
 * Autorizado por resetToken (fluxo público) ou pelo Bearer da sessão (fluxo autenticado).
 * @returns {Promise<{ updated: boolean }>}
 */
export async function resetPassword({ email, tipo, novaSenha, resetToken, userId } = {}) {
  return httpClient.put('/auth/recuperar-senha/redefinir', {
    email: email ? String(email).trim() : undefined,
    tipo: normalizeRole(tipo),
    novaSenha,
    resetToken: resetToken || undefined,
    userId: userId ?? undefined,
  });
}
