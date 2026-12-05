import { AppError } from '../../../utils/errors';
import { unmaskDigits } from '../../../utils/masks';
import { readDb, writeDb, withDelay } from '../../mockStorage';

const COLLECTION_BY_ROLE = {
  usuario: 'usuarios',
  empresa: 'empresas',
  ong: 'ongs',
};

function sanitize(record, tipo) {
  const { senha: _senha, senhaHash: _senhaHash, ...safe } = record;
  return structuredClone({ ...safe, tipo, foto: safe.foto || null });
}

function notFound() {
  return new AppError({ code: 'NOT_FOUND', status: 404, message: 'Perfil não encontrado.' });
}

function getCollectionKey(tipo) {
  const key = COLLECTION_BY_ROLE[tipo];
  if (!key) throw notFound();
  return key;
}

export async function getProfile(tipo, id) {
  return withDelay(() => {
    const key = getCollectionKey(tipo);
    const db = readDb();
    const found = (db[key] || []).find((item) => Number(item.id) === Number(id));
    if (!found) throw notFound();
    return sanitize(found, tipo);
  });
}

export async function updateProfile(tipo, id, payload = {}) {
  return withDelay(() => {
    const key = getCollectionKey(tipo);
    const db = readDb();
    const collection = db[key] || [];
    const index = collection.findIndex((item) => Number(item.id) === Number(id));
    if (index === -1) throw notFound();

    const email = String(payload.email ?? '').trim().toLowerCase();
    const duplicated = collection.some(
      (item) =>
        Number(item.id) !== Number(id) && String(item.email ?? '').trim().toLowerCase() === email
    );
    if (duplicated) {
      throw new AppError({
        code: 'CONFLICT',
        status: 409,
        message: 'Este e-mail já está em uso neste perfil.',
        fieldErrors: { email: 'Este e-mail já está cadastrado neste perfil.' },
      });
    }

    const current = collection[index];
    const next = {
      ...current,
      nome: String(payload.nome ?? current.nome).trim(),
      email,
      telefone: unmaskDigits(payload.telefone ?? current.telefone),
      foto: payload.foto ?? null,
      updatedAt: new Date().toISOString(),
    };
    if (tipo === 'empresa') {
      next.endereco = String(payload.endereco ?? current.endereco).trim();
    }

    const nextCollection = [...collection];
    nextCollection[index] = next;
    writeDb({ ...db, [key]: nextCollection });

    return sanitize(next, tipo);
  });
}
