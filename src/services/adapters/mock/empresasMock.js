import { AppError } from '../../../utils/errors';
import { readDb, withDelay } from '../../mockStorage';

function sanitizeEmpresa(raw) {
  if (!raw) return null;
  const { senha: _senha, ...safe } = raw;
  return structuredClone({
    ...safe,
    tipo: 'empresa',
    foto: safe.foto || null,
  });
}

export async function list({ busca = '' } = {}) {
  return withDelay(() => {
    const db = readDb();
    let empresas = (db.empresas || []).map(sanitizeEmpresa);

    const query = String(busca ?? '').trim().toLowerCase();
    if (query) {
      empresas = empresas.filter(
        (empresa) =>
          String(empresa.nome || '').toLowerCase().includes(query) ||
          String(empresa.endereco || '').toLowerCase().includes(query)
      );
    }

    empresas.sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));

    return empresas;
  });
}

export async function getById(id) {
  return withDelay(() => {
    const db = readDb();
    const numericId = Number(id);
    const found = (db.empresas || []).find((empresa) => Number(empresa.id) === numericId);

    if (!found) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Empresa não encontrada.',
      });
    }

    return sanitizeEmpresa(found);
  });
}
