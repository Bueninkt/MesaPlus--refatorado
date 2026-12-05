import { env } from '../config/env';
import { SESSION_STORAGE_KEY } from './mockStorage';
import * as mockAdapter from './adapters/mock/authMock';
import * as httpAdapter from './adapters/http/authHttp';

export { SESSION_STORAGE_KEY };

const adapter = env.useMocks ? mockAdapter : httpAdapter;

const VALID_ROLES = new Set(['usuario', 'empresa', 'ong']);

function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return null;
  const { senha: _ignored, ...safeUser } = user;
  if (safeUser.tipo === 'pessoa') {
    safeUser.tipo = 'usuario';
  }
  return safeUser;
}

function isStorageAvailable() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function writeSession(session) {
  if (!isStorageAvailable()) return;
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearSession() {
  if (!isStorageAvailable()) return;
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
}

export const authService = {
  /**
   * @param {{ email: string, senha: string, tipo: 'usuario' | 'empresa' | 'ong' }} credentials
   * @returns {Promise<{ token: string, user: Object }>}
   */
  async login(credentials) {
    const response = await adapter.login(credentials);
    const safeUser = sanitizeUser(response?.user);
    const session = {
      token: response?.token,
      user: safeUser,
    };
    writeSession(session);
    return session;
  },

  async logout() {
    try {
      await adapter.logout();
    } catch {
      // Best-effort: local session must always be cleared
    } finally {
      clearSession();
    }
  },

  /**
   * Cadastra uma nova conta no perfil informado e retorna a entidade sem o campo senha.
   * @param {'usuario' | 'empresa' | 'ong'} tipo
   * @param {Object} payload
   * @returns {Promise<Object>}
   */
  async register(tipo, payload) {
    const created = await adapter.register(tipo, payload);
    return sanitizeUser(created);
  },

  getSession() {
    if (!isStorageAvailable()) return null;

    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      const safeUser = sanitizeUser(parsed?.user);
      const token = typeof parsed?.token === 'string' ? parsed.token.trim() : '';

      if (!token || !safeUser || !safeUser.id || !VALID_ROLES.has(safeUser.tipo)) {
        clearSession();
        return null;
      }

      return { token, user: safeUser };
    } catch {
      clearSession();
      return null;
    }
  },

  /**
   * Etapa 1 da recuperação: envia código para o e-mail da conta.
   * @param {{ email: string, tipo: 'usuario' | 'empresa' | 'ong' }} params
   * @returns {Promise<{ sent: boolean, expiresInMinutes: number, mockCode?: string }>}
   */
  requestPasswordReset(params) {
    return adapter.requestPasswordReset(params);
  },

  /**
   * Etapa 2 da recuperação: valida o código e obtém um resetToken.
   * @param {{ email: string, tipo: string, codigo: string }} params
   * @returns {Promise<{ verified: boolean, resetToken: string }>}
   */
  verifyResetCode(params) {
    return adapter.verifyResetCode(params);
  },

  /**
   * Etapa 3: redefine a senha (via resetToken ou sessão ativa).
   * @param {{ email?: string, tipo: string, novaSenha: string, resetToken?: string, userId?: number }} params
   * @returns {Promise<{ updated: boolean }>}
   */
  resetPassword(params) {
    return adapter.resetPassword(params);
  },

  updateSessionUser(nextUser) {
    const current = this.getSession();
    if (!current) return null;

    const safeUser = sanitizeUser(nextUser);
    if (!safeUser) return current;

    const nextSession = {
      token: current.token,
      user: safeUser,
    };
    writeSession(nextSession);
    return nextSession;
  },
};
