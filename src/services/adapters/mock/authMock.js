import { AppError } from '../../../utils/errors';
import { readDb, withDelay } from '../../mockStorage';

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
