import { AppError } from '../../../utils/errors';
import { unmaskDigits } from '../../../utils/masks';
import { nextId, readDb, writeDb, withDelay, SESSION_STORAGE_KEY } from '../../mockStorage';

const RESET_CODE_TTL_MINUTES = 15;

const COLLECTION_BY_ROLE = {
  usuario: 'usuarios',
  empresa: 'empresas',
  ong: 'ongs',
};

function normalizeRole(tipo) {
  if (tipo === 'pessoa') return 'usuario';
  return tipo;
}

export async function login(credentials) {
  return withDelay(() => {
    const email = String(credentials?.email ?? '').trim().toLowerCase();
    const senha = String(credentials?.senha ?? '');
    const tipo = normalizeRole(credentials?.tipo);

    const collectionKey = COLLECTION_BY_ROLE[tipo];
    if (!collectionKey || !email || !senha) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        status: 401,
        message: 'E-mail, senha ou tipo de conta incorretos.',
      });
    }

    const db = readDb();
    const credencial = (db.credenciais || []).find(
      (item) =>
        item.role === tipo &&
        String(item.email || '').trim().toLowerCase() === email &&
        item.senha === senha
    );

    if (!credencial) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        status: 401,
        message: 'E-mail, senha ou tipo de conta incorretos.',
      });
    }

    const collection = db[collectionKey] || [];
    const record = collection.find((item) => item.id === credencial.userId);

    if (!record) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        status: 401,
        message: 'E-mail, senha ou tipo de conta incorretos.',
      });
    }

    const { senha: _ignored, ...safeUser } = record;
    const session = {
      token: `mock-jwt-${tipo}-${record.id}-${Date.now()}`,
      user: structuredClone(safeUser),
    };

    return session;
  });
}

export async function logout() {
  return withDelay(() => ({ ok: true }), 0);
}

export async function register(tipo, payload = {}) {
  return withDelay(() => {
    const collectionKey = COLLECTION_BY_ROLE[tipo];
    if (!collectionKey) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 400,
        message: 'Tipo de cadastro inválido.',
      });
    }

    const nome = String(payload?.nome ?? '').trim();
    const email = normalizeEmail(payload?.email);
    const senha = String(payload?.senha ?? '');
    const telefone = unmaskDigits(payload?.telefone);
    const cpf = tipo === 'usuario' ? unmaskDigits(payload?.cpf) : undefined;
    const cnpjMei = tipo === 'empresa' ? unmaskDigits(payload?.cnpjMei) : undefined;
    const endereco = tipo === 'empresa' ? String(payload?.endereco ?? '').trim() : undefined;

    const db = readDb();
    const collection = db[collectionKey] || [];
    const fieldErrors = {};

    if (collection.some((item) => normalizeEmail(item.email) === email)) {
      fieldErrors.email = 'Este e-mail já está cadastrado para este perfil.';
    }

    if (tipo === 'usuario' && collection.some((item) => unmaskDigits(item.cpf) === cpf)) {
      fieldErrors.cpf = 'Este CPF já está cadastrado.';
    }

    if (tipo === 'empresa' && collection.some((item) => unmaskDigits(item.cnpjMei) === cnpjMei)) {
      fieldErrors.cnpjMei = 'Este CNPJ/MEI já está cadastrado.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      throw new AppError({
        code: 'CONFLICT',
        status: 409,
        message: 'Já existe um cadastro com os dados informados.',
        fieldErrors,
      });
    }

    const nowIso = new Date().toISOString();
    const id = nextId(collection);

    const baseRecord = {
      id,
      tipo,
      nome,
      email,
      telefone,
      foto: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    let newRecord = baseRecord;
    if (tipo === 'usuario') {
      newRecord = { ...baseRecord, cpf };
    } else if (tipo === 'empresa') {
      newRecord = { ...baseRecord, cnpjMei, endereco };
    }

    const credenciais = db.credenciais || [];
    const credencialId = nextId(credenciais);
    const nextCredenciais = [
      ...credenciais,
      { id: credencialId, role: tipo, userId: id, email, senha },
    ];

    writeDb({
      ...db,
      [collectionKey]: [...collection, newRecord],
      credenciais: nextCredenciais,
    });

    return structuredClone(newRecord);
  });
}

/* ------------------------------------------------------------------ */
/* Recuperação / alteração de senha                                    */
/* ------------------------------------------------------------------ */

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

function findAccount(db, email, tipo) {
  const collectionKey = COLLECTION_BY_ROLE[tipo];
  if (!collectionKey) return null;
  const record = (db[collectionKey] || []).find((item) => normalizeEmail(item.email) === email);
  if (!record) return null;
  return { collectionKey, record };
}

function generateNumericCode() {
  const values = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(values);
  } else {
    values[0] = Math.floor(Math.random() * 1_000_000);
  }
  return String(values[0] % 1_000_000).padStart(6, '0');
}

function generateResetToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `mock-reset-${crypto.randomUUID()}`;
  }
  return `mock-reset-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function readActiveSession() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function invalidCodeError() {
  return new AppError({
    code: 'VALIDATION_ERROR',
    status: 400,
    message: 'Código inválido ou expirado.',
  });
}

export async function requestPasswordReset({ email, tipo } = {}) {
  return withDelay(() => {
    const normalizedEmail = normalizeEmail(email);
    const role = normalizeRole(tipo);
    const db = readDb();
    const account = findAccount(db, normalizedEmail, role);

    if (!account) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Conta não encontrada para o e-mail e perfil informados.',
      });
    }

    const codigo = generateNumericCode();
    const expiresAt = new Date(Date.now() + RESET_CODE_TTL_MINUTES * 60 * 1000).toISOString();

    const resets = (db.passwordResets || []).filter(
      (item) => !(item.email === normalizedEmail && item.tipo === role)
    );
    resets.push({
      email: normalizedEmail,
      tipo: role,
      codigo,
      resetToken: null,
      verified: false,
      expiresAt,
    });

    writeDb({ ...db, passwordResets: resets });

    return { sent: true, expiresInMinutes: RESET_CODE_TTL_MINUTES, mockCode: codigo };
  });
}

export async function verifyResetCode({ email, tipo, codigo } = {}) {
  return withDelay(() => {
    const normalizedEmail = normalizeEmail(email);
    const role = normalizeRole(tipo);
    const code = String(codigo ?? '').trim();
    const db = readDb();
    const resets = db.passwordResets || [];

    const index = resets.findIndex(
      (item) =>
        item.email === normalizedEmail &&
        item.tipo === role &&
        item.codigo &&
        item.codigo === code &&
        new Date(item.expiresAt).getTime() > Date.now()
    );

    if (index === -1) {
      throw invalidCodeError();
    }

    const resetToken = generateResetToken();
    const nextResets = [...resets];
    nextResets[index] = { ...nextResets[index], codigo: null, verified: true, resetToken };

    writeDb({ ...db, passwordResets: nextResets });

    return { verified: true, resetToken };
  });
}

export async function resetPassword({ email, tipo, novaSenha, resetToken, userId } = {}) {
  return withDelay(() => {
    const role = normalizeRole(tipo);
    const senha = String(novaSenha ?? '');
    const collectionKey = COLLECTION_BY_ROLE[role];

    if (!collectionKey || !senha) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 400,
        message: 'Dados insuficientes para redefinir a senha.',
      });
    }

    const db = readDb();
    const collection = db[collectionKey] || [];
    const resets = db.passwordResets || [];

    let record = null;
    let authorizedEmail = null;

    // Caminho (a): token de recuperação válido
    if (resetToken) {
      const normalizedEmail = normalizeEmail(email);
      const reset = resets.find(
        (item) =>
          item.email === normalizedEmail &&
          item.tipo === role &&
          item.verified &&
          item.resetToken === resetToken &&
          new Date(item.expiresAt).getTime() > Date.now()
      );
      if (reset) {
        record = collection.find((item) => normalizeEmail(item.email) === normalizedEmail) || null;
        authorizedEmail = normalizedEmail;
      }
    }

    // Caminho (b): sessão ativa correspondente (fluxo autenticado vindo do perfil)
    if (!record) {
      const session = readActiveSession();
      const sessionUser = session?.user;
      const sessionRole = normalizeRole(sessionUser?.tipo);
      const matchesId = userId != null && Number(sessionUser?.id) === Number(userId);
      const matchesEmail = email && normalizeEmail(sessionUser?.email) === normalizeEmail(email);

      if (session?.token && sessionUser && sessionRole === role && (matchesId || matchesEmail)) {
        record = collection.find((item) => Number(item.id) === Number(sessionUser.id)) || null;
        authorizedEmail = record ? normalizeEmail(record.email) : null;
      }
    }

    if (!record) {
      throw new AppError({
        code: 'UNAUTHORIZED',
        status: 401,
        message: 'Não foi possível validar a solicitação. Reinicie a recuperação de senha.',
      });
    }

    const nowIso = new Date().toISOString();

    const nextCollection = collection.map((item) =>
      item.id === record.id ? { ...item, updatedAt: nowIso } : item
    );

    const credenciais = db.credenciais || [];
    let found = false;
    const nextCredenciais = credenciais.map((item) => {
      if (item.role === role && Number(item.userId) === Number(record.id)) {
        found = true;
        return { ...item, email: record.email, senha };
      }
      return item;
    });
    if (!found) {
      const nextCredId = credenciais.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
      nextCredenciais.push({ id: nextCredId, role, userId: record.id, email: record.email, senha });
    }

    const nextResets = resets.filter(
      (item) => !(item.email === authorizedEmail && item.tipo === role)
    );

    writeDb({
      ...db,
      [collectionKey]: nextCollection,
      credenciais: nextCredenciais,
      passwordResets: nextResets,
    });

    return { updated: true };
  });
}
