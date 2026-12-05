import { AppError } from '../../../utils/errors';
import { nextId, readDb, writeDb, withDelay, SESSION_STORAGE_KEY } from '../../mockStorage';

function getCurrentSessionUser() {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user || null;
  } catch {
    return null;
  }
}

function requireBeneficiarioSession() {
  const user = getCurrentSessionUser();
  if (!user) {
    throw new AppError({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'Você precisa estar autenticado para acessar os favoritos.',
    });
  }

  if (user.tipo === 'empresa') {
    throw new AppError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Empresas não possuem lista de favoritos.',
    });
  }

  if (user.tipo !== 'usuario' && user.tipo !== 'ong') {
    throw new AppError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Perfil sem permissão para gerenciar favoritos.',
    });
  }

  return user;
}

function sanitizeEmpresa(rawEmpresa) {
  if (!rawEmpresa) return null;
  const safe = structuredClone(rawEmpresa);
  delete safe.senha;
  safe.tipo = 'empresa';
  safe.foto = safe.foto || null;
  return safe;
}

function hydrateFavorito(rawFav, db) {
  const empresaRecord = (db.empresas || []).find(
    (item) => Number(item.id) === Number(rawFav.empresaId)
  );

  const empresa = empresaRecord
    ? sanitizeEmpresa(empresaRecord)
    : {
        id: Number(rawFav.empresaId),
        tipo: 'empresa',
        nome: 'Empresa Parceira',
        email: '',
        cnpjMei: '',
        telefone: '',
        endereco: '',
        foto: null,
        createdAt: rawFav.createdAt,
        updatedAt: rawFav.createdAt,
      };

  return structuredClone({
    id: Number(rawFav.id),
    solicitanteTipo: rawFav.solicitanteTipo,
    solicitanteId: Number(rawFav.solicitanteId),
    empresaId: Number(rawFav.empresaId),
    empresa,
    createdAt: rawFav.createdAt,
  });
}

function sortByNewest(a, b) {
  const dateDiff = String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  if (dateDiff !== 0) return dateDiff;
  return Number(b.id) - Number(a.id);
}

function paginateItems(items, page = 1, pageSize = 6) {
  const safePageSize = Math.max(1, Number(pageSize) || 6);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (safePage - 1) * safePageSize;
  const sliced = items.slice(startIndex, startIndex + safePageSize);

  return {
    items: sliced,
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages,
    },
  };
}

export async function list({ page = 1, pageSize = 6 } = {}) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const db = readDb();

    const records = (db.favoritos || [])
      .filter(
        (fav) =>
          fav.solicitanteTipo === user.tipo && Number(fav.solicitanteId) === Number(user.id)
      )
      .sort(sortByNewest);

    const hydrated = records.map((fav) => hydrateFavorito(fav, db));
    return paginateItems(hydrated, page, pageSize);
  });
}

export async function add({ empresaId } = {}) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const parsedEmpresaId =
      typeof empresaId === 'boolean' || empresaId === '' || empresaId === null
        ? NaN
        : Number(empresaId);

    if (!Number.isInteger(parsedEmpresaId) || parsedEmpresaId <= 0) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 422,
        message: 'Empresa inválida.',
        fieldErrors: { empresaId: 'Selecione uma empresa válida.' },
      });
    }

    const db = readDb();
    const empresaRecord = (db.empresas || []).find(
      (item) => Number(item.id) === parsedEmpresaId
    );

    if (!empresaRecord) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Empresa não encontrada.',
      });
    }

    const duplicate = (db.favoritos || []).find(
      (fav) =>
        fav.solicitanteTipo === user.tipo &&
        Number(fav.solicitanteId) === Number(user.id) &&
        Number(fav.empresaId) === parsedEmpresaId
    );

    if (duplicate) {
      throw new AppError({
        code: 'ALREADY_FAVORITED',
        status: 409,
        message: 'Esta empresa já está nos seus favoritos.',
      });
    }

    const newRecord = {
      id: nextId(db.favoritos),
      solicitanteTipo: user.tipo,
      solicitanteId: Number(user.id),
      empresaId: parsedEmpresaId,
      createdAt: new Date().toISOString(),
    };

    db.favoritos = [...(db.favoritos || []), newRecord];
    writeDb(db);

    return hydrateFavorito(newRecord, db);
  });
}

export async function remove(favoritoId) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const numericId = Number(favoritoId);

    const db = readDb();
    const index = (db.favoritos || []).findIndex(
      (item) => Number(item.id) === numericId
    );

    if (index === -1) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Favorito não encontrado.',
      });
    }

    const existing = db.favoritos[index];
    if (
      existing.solicitanteTipo !== user.tipo ||
      Number(existing.solicitanteId) !== Number(user.id)
    ) {
      throw new AppError({
        code: 'FORBIDDEN',
        status: 403,
        message: 'Você não tem permissão para remover este favorito.',
      });
    }

    db.favoritos.splice(index, 1);
    writeDb(db);

    return {
      removed: true,
      id: numericId,
    };
  });
}

export async function check(empresaId) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const numericEmpresaId = Number(empresaId);
    const db = readDb();

    const found = (db.favoritos || []).find(
      (fav) =>
        fav.solicitanteTipo === user.tipo &&
        Number(fav.solicitanteId) === Number(user.id) &&
        Number(fav.empresaId) === numericEmpresaId
    );

    return {
      favorited: Boolean(found),
      favoritoId: found ? Number(found.id) : null,
    };
  });
}
