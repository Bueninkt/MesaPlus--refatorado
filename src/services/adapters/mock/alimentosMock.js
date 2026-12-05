import { AppError } from '../../../utils/errors';
import { mediaService } from '../../mediaService';
import { nextId, readDb, writeDb, withDelay, SESSION_STORAGE_KEY } from '../../mockStorage';

export function getTodayLocalIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resolveAlimentoStatus(alimento) {
  if (!alimento) return 'inativo';
  if (alimento.status === 'inativo') return 'inativo';

  const todayLocal = getTodayLocalIso();
  if (alimento.dataValidade && alimento.dataValidade < todayLocal) {
    return 'vencido';
  }

  if (Number(alimento.quantidade) <= 0) {
    return 'esgotado';
  }

  return 'disponivel';
}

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

function requireEmpresaSession() {
  const user = getCurrentSessionUser();
  if (!user) {
    throw new AppError({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'Você precisa estar autenticado para realizar esta ação.',
    });
  }

  if (user.tipo !== 'empresa') {
    throw new AppError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Apenas contas do tipo empresa podem gerenciar alimentos.',
    });
  }

  return user;
}

export function hydrateAlimento(raw, db) {
  const empresaRecord = (db.empresas || []).find((e) => e.id === Number(raw.empresaId));
  const empresa = empresaRecord
    ? {
        id: empresaRecord.id,
        nome: empresaRecord.nome,
        endereco: empresaRecord.endereco,
        foto: empresaRecord.foto || null,
      }
    : {
        id: Number(raw.empresaId),
        nome: 'Empresa Parceira',
        endereco: '',
        foto: null,
      };

  const tipoPesoRecord = (db.tiposPeso || []).find((tp) => tp.id === Number(raw.tipoPesoId));
  const tipoPeso = tipoPesoRecord
    ? { id: tipoPesoRecord.id, tipo: tipoPesoRecord.tipo }
    : { id: Number(raw.tipoPesoId), tipo: '' };

  const rawCatIds = Array.isArray(raw.categoriaIds) ? raw.categoriaIds.map(Number) : [];
  const categorias = rawCatIds
    .map((catId) => (db.categorias || []).find((c) => c.id === catId))
    .filter(Boolean)
    .map((c) => ({ id: c.id, nome: c.nome }));

  const status = resolveAlimentoStatus(raw);

  return structuredClone({
    id: raw.id,
    empresaId: Number(raw.empresaId),
    empresa,
    nome: raw.nome,
    descricao: raw.descricao,
    dataValidade: raw.dataValidade,
    quantidade: Number(raw.quantidade),
    peso: Number(raw.peso),
    tipoPesoId: Number(raw.tipoPesoId),
    tipoPeso,
    categorias,
    imagem: raw.imagem || null,
    status,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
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

export async function list(filters = {}) {
  return withDelay(() => {
    const db = readDb();
    let hydrated = (db.alimentos || []).map((item) => hydrateAlimento(item, db));

    if (filters.empresaId !== undefined && filters.empresaId !== null && filters.empresaId !== '') {
      const targetEmpresaId = Number(filters.empresaId);
      hydrated = hydrated.filter((item) => item.empresaId === targetEmpresaId);
    }

    if (filters.categoriaId !== undefined && filters.categoriaId !== null && filters.categoriaId !== '') {
      const targetCatId = Number(filters.categoriaId);
      hydrated = hydrated.filter((item) => item.categorias.some((c) => c.id === targetCatId));
    }

    if (filters.dataValidadeAte) {
      const maxDate = String(filters.dataValidadeAte).trim();
      hydrated = hydrated.filter((item) => item.dataValidade <= maxDate);
    }

    if (filters.busca) {
      const query = String(filters.busca).trim().toLowerCase();
      if (query) {
        hydrated = hydrated.filter(
          (item) =>
            item.nome.toLowerCase().includes(query) ||
            item.descricao.toLowerCase().includes(query) ||
            String(item.empresa?.nome || '').toLowerCase().includes(query)
        );
      }
    }

    const apenasDisponiveis =
      filters.apenasDisponiveis !== undefined ? Boolean(filters.apenasDisponiveis) : true;

    if (apenasDisponiveis) {
      hydrated = hydrated.filter((item) => item.status === 'disponivel' && item.quantidade > 0);
    }

    hydrated.sort(sortByNewest);

    return paginateItems(hydrated, filters.page ?? 1, filters.pageSize ?? 4);
  });
}

export async function getById(id) {
  return withDelay(() => {
    const db = readDb();
    const numericId = Number(id);
    const found = (db.alimentos || []).find((item) => item.id === numericId);

    if (!found) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Alimento não encontrado.',
      });
    }

    return hydrateAlimento(found, db);
  });
}

export async function listByEmpresa(empresaId, params = {}) {
  return list({
    empresaId: Number(empresaId),
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 10,
    apenasDisponiveis: Boolean(params.apenasDisponiveis ?? false),
  });
}

export async function create(payload = {}) {
  return withDelay(() => {
    const user = requireEmpresaSession();
    const db = readDb();
    const nowIso = new Date().toISOString();

    const newRecord = {
      id: nextId(db.alimentos),
      empresaId: user.id,
      nome: String(payload.nome ?? '').trim(),
      descricao: String(payload.descricao ?? '').trim(),
      dataValidade: String(payload.dataValidade ?? '').trim(),
      quantidade: Math.trunc(Number(payload.quantidade ?? 0)),
      peso: Math.round(Number(payload.peso ?? 0) * 100) / 100,
      tipoPesoId: Number(payload.tipoPesoId),
      categoriaIds: Array.isArray(payload.categoriaIds)
        ? Array.from(new Set(payload.categoriaIds.map(Number)))
        : [],
      imagem: payload.imagem
        ? { url: String(payload.imagem.url), publicId: String(payload.imagem.publicId) }
        : null,
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    newRecord.status = resolveAlimentoStatus(newRecord);

    db.alimentos = [...(db.alimentos || []), newRecord];
    writeDb(db);

    return hydrateAlimento(newRecord, db);
  });
}

export async function update(id, payload = {}) {
  return withDelay(async () => {
    const user = requireEmpresaSession();
    const db = readDb();
    const numericId = Number(id);
    const index = (db.alimentos || []).findIndex((item) => item.id === numericId);

    if (index === -1) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Alimento não encontrado.',
      });
    }

    const existing = db.alimentos[index];
    if (Number(existing.empresaId) !== Number(user.id)) {
      throw new AppError({
        code: 'FORBIDDEN',
        status: 403,
        message: 'Você não tem permissão para editar este alimento.',
      });
    }

    const oldPublicId = existing.imagem?.publicId || null;
    const nextImagem =
      payload.imagem !== undefined
        ? payload.imagem
          ? { url: String(payload.imagem.url), publicId: String(payload.imagem.publicId) }
          : null
        : existing.imagem;

    const updatedRecord = {
      ...existing,
      nome: payload.nome !== undefined ? String(payload.nome).trim() : existing.nome,
      descricao:
        payload.descricao !== undefined ? String(payload.descricao).trim() : existing.descricao,
      dataValidade:
        payload.dataValidade !== undefined
          ? String(payload.dataValidade).trim()
          : existing.dataValidade,
      quantidade:
        payload.quantidade !== undefined
          ? Math.trunc(Number(payload.quantidade))
          : existing.quantidade,
      peso:
        payload.peso !== undefined
          ? Math.round(Number(payload.peso) * 100) / 100
          : existing.peso,
      tipoPesoId:
        payload.tipoPesoId !== undefined ? Number(payload.tipoPesoId) : existing.tipoPesoId,
      categoriaIds:
        payload.categoriaIds !== undefined
          ? Array.from(new Set(payload.categoriaIds.map(Number)))
          : existing.categoriaIds,
      imagem: nextImagem,
      status: payload.status !== undefined ? payload.status : existing.status === 'inativo' ? 'inativo' : 'disponivel',
      updatedAt: new Date().toISOString(),
    };

    updatedRecord.status = resolveAlimentoStatus(updatedRecord);

    db.alimentos[index] = updatedRecord;
    writeDb(db);

    const newPublicId = updatedRecord.imagem?.publicId || null;
    if (oldPublicId && oldPublicId !== newPublicId) {
      mediaService.removeImage(oldPublicId).catch(() => {});
    }

    return hydrateAlimento(updatedRecord, db);
  });
}

export async function remove(id) {
  return withDelay(async () => {
    const user = requireEmpresaSession();
    const db = readDb();
    const numericId = Number(id);
    const index = (db.alimentos || []).findIndex((item) => item.id === numericId);

    if (index === -1) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Alimento não encontrado.',
      });
    }

    const existing = db.alimentos[index];
    if (Number(existing.empresaId) !== Number(user.id)) {
      throw new AppError({
        code: 'FORBIDDEN',
        status: 403,
        message: 'Você não tem permissão para excluir este alimento.',
      });
    }

    const oldPublicId = existing.imagem?.publicId || null;
    db.alimentos.splice(index, 1);
    writeDb(db);

    if (oldPublicId) {
      mediaService.removeImage(oldPublicId).catch(() => {});
    }

    return { removed: true, id: numericId };
  });
}
