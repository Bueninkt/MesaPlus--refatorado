import { AppError } from '../../../utils/errors';
import { nextId, readDb, writeDb, withDelay, SESSION_STORAGE_KEY } from '../../mockStorage';
import { getTodayLocalIso, hydrateAlimento } from './alimentosMock';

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
      message: 'Você precisa estar autenticado para realizar esta ação.',
    });
  }

  if (user.tipo === 'empresa') {
    throw new AppError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Empresas não podem realizar reservas.',
    });
  }

  if (user.tipo !== 'usuario' && user.tipo !== 'ong') {
    throw new AppError({
      code: 'FORBIDDEN',
      status: 403,
      message: 'Perfil sem permissão para acessar reservas.',
    });
  }

  return user;
}

function buildFallbackAlimento(rawPedido, db) {
  const empresaRecord = (db.empresas || []).find(
    (e) => Number(e.id) === Number(rawPedido.empresaId)
  );
  const empresa = empresaRecord
    ? {
        id: empresaRecord.id,
        nome: empresaRecord.nome,
        endereco: empresaRecord.endereco,
        foto: empresaRecord.foto || null,
      }
    : {
        id: Number(rawPedido.empresaId),
        nome: 'Empresa Parceira',
        endereco: '',
        foto: null,
      };

  const snapshot = rawPedido.alimentoSnapshot || {};

  return structuredClone({
    id: Number(rawPedido.alimentoId),
    empresaId: Number(rawPedido.empresaId),
    empresa,
    nome: snapshot.nome || 'Alimento indisponível',
    descricao: snapshot.descricao || 'Este alimento foi removido do catálogo pela empresa.',
    dataValidade: snapshot.dataValidade || '',
    quantidade: 0,
    peso: Number(snapshot.peso ?? 0),
    tipoPesoId: Number(snapshot.tipoPesoId ?? 0),
    tipoPeso: snapshot.tipoPeso || { id: 0, tipo: '' },
    categorias: Array.isArray(snapshot.categorias) ? snapshot.categorias : [],
    imagem: snapshot.imagem || null,
    status: 'inativo',
    createdAt: rawPedido.createdAt,
    updatedAt: rawPedido.updatedAt,
  });
}

function hydratePedido(rawPedido, db) {
  const rawAlimento = (db.alimentos || []).find(
    (item) => Number(item.id) === Number(rawPedido.alimentoId)
  );

  const alimento = rawAlimento
    ? hydrateAlimento(rawAlimento, db)
    : buildFallbackAlimento(rawPedido, db);

  return structuredClone({
    id: Number(rawPedido.id),
    solicitanteTipo: rawPedido.solicitanteTipo,
    solicitanteId: Number(rawPedido.solicitanteId),
    alimentoId: Number(rawPedido.alimentoId),
    empresaId: Number(rawPedido.empresaId),
    quantidade: Number(rawPedido.quantidade),
    status: rawPedido.status,
    alimento,
    createdAt: rawPedido.createdAt,
    updatedAt: rawPedido.updatedAt,
  });
}

function sortByNewest(a, b) {
  const dateDiff = String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  if (dateDiff !== 0) return dateDiff;
  return Number(b.id) - Number(a.id);
}

function paginateItems(items, page = 1, pageSize = 4) {
  const safePageSize = Math.max(1, Number(pageSize) || 4);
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

export async function list({ page = 1, pageSize = 4, incluirCancelados = false } = {}) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const db = readDb();

    let records = (db.pedidos || []).filter(
      (p) =>
        p.solicitanteTipo === user.tipo && Number(p.solicitanteId) === Number(user.id)
    );

    if (!incluirCancelados) {
      records = records.filter((p) => p.status === 'reservado');
    }

    records.sort(sortByNewest);

    const hydrated = records.map((p) => hydratePedido(p, db));
    return paginateItems(hydrated, page, pageSize);
  });
}

export async function create({ alimentoId, quantidade } = {}) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();

    const parsedAlimentoId =
      typeof alimentoId === 'boolean' || alimentoId === '' || alimentoId === null
        ? NaN
        : Number(alimentoId);
    if (!Number.isInteger(parsedAlimentoId) || parsedAlimentoId <= 0) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 422,
        message: 'Alimento inválido para reserva.',
        fieldErrors: { alimentoId: 'Selecione um alimento válido.' },
      });
    }

    const parsedQuantidade =
      typeof quantidade === 'boolean' || quantidade === '' || quantidade === null
        ? NaN
        : Number(quantidade);
    if (!Number.isInteger(parsedQuantidade) || parsedQuantidade < 1) {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 422,
        message: 'Informe uma quantidade inteira maior ou igual a 1.',
        fieldErrors: { quantidade: 'A quantidade deve ser um número inteiro maior ou igual a 1.' },
      });
    }

    const db = readDb();
    const alimentoIndex = (db.alimentos || []).findIndex(
      (item) => Number(item.id) === parsedAlimentoId
    );

    if (alimentoIndex === -1) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Alimento não encontrado.',
      });
    }

    const existingAlimento = db.alimentos[alimentoIndex];
    const todayLocal = getTodayLocalIso();
    const currentQuantidade = Math.max(0, Math.trunc(Number(existingAlimento.quantidade) || 0));

    // Recalcula validade e estoque dinamicamente antes de checar disponibilidade
    let resolvedStatus = existingAlimento.status;
    if (resolvedStatus !== 'inativo') {
      if (existingAlimento.dataValidade && existingAlimento.dataValidade < todayLocal) {
        resolvedStatus = 'vencido';
      } else if (currentQuantidade <= 0) {
        resolvedStatus = 'esgotado';
      } else {
        resolvedStatus = 'disponivel';
      }
    }

    if (resolvedStatus !== existingAlimento.status) {
      db.alimentos[alimentoIndex] = {
        ...existingAlimento,
        status: resolvedStatus,
        updatedAt: new Date().toISOString(),
      };
      writeDb(db);
    }

    if (resolvedStatus !== 'disponivel' || currentQuantidade <= 0) {
      throw new AppError({
        code: 'OUT_OF_STOCK',
        status: 409,
        message: 'Este alimento não está mais disponível para reserva.',
      });
    }

    if (parsedQuantidade > currentQuantidade) {
      throw new AppError({
        code: 'OUT_OF_STOCK',
        status: 409,
        message: 'Quantidade solicitada excede o estoque disponível.',
      });
    }

    const nowIso = new Date().toISOString();
    const nextQuantidade = currentQuantidade - parsedQuantidade;
    const nextStatus = nextQuantidade === 0 ? 'esgotado' : 'disponivel';

    const updatedAlimentoRecord = {
      ...existingAlimento,
      quantidade: nextQuantidade,
      status: nextStatus,
      updatedAt: nowIso,
    };

    const hydratedSnapshot = hydrateAlimento(updatedAlimentoRecord, db);

    const newPedidoRecord = {
      id: nextId(db.pedidos),
      solicitanteTipo: user.tipo,
      solicitanteId: Number(user.id),
      alimentoId: Number(existingAlimento.id),
      empresaId: Number(existingAlimento.empresaId),
      quantidade: parsedQuantidade,
      status: 'reservado',
      alimentoSnapshot: {
        nome: hydratedSnapshot.nome,
        descricao: hydratedSnapshot.descricao,
        dataValidade: hydratedSnapshot.dataValidade,
        peso: hydratedSnapshot.peso,
        tipoPesoId: hydratedSnapshot.tipoPesoId,
        tipoPeso: hydratedSnapshot.tipoPeso,
        categorias: hydratedSnapshot.categorias,
        imagem: hydratedSnapshot.imagem,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.alimentos[alimentoIndex] = updatedAlimentoRecord;
    db.pedidos = [...(db.pedidos || []), newPedidoRecord];
    writeDb(db);

    return hydratePedido(newPedidoRecord, db);
  });
}

export async function cancel(pedidoId) {
  return withDelay(() => {
    const user = requireBeneficiarioSession();
    const numericPedidoId = Number(pedidoId);

    const db = readDb();
    const pedidoIndex = (db.pedidos || []).findIndex(
      (item) => Number(item.id) === numericPedidoId
    );

    if (pedidoIndex === -1) {
      throw new AppError({
        code: 'NOT_FOUND',
        status: 404,
        message: 'Pedido não encontrado.',
      });
    }

    const existingPedido = db.pedidos[pedidoIndex];

    if (
      existingPedido.solicitanteTipo !== user.tipo ||
      Number(existingPedido.solicitanteId) !== Number(user.id)
    ) {
      throw new AppError({
        code: 'FORBIDDEN',
        status: 403,
        message: 'Você não tem permissão para cancelar esta reserva.',
      });
    }

    if (existingPedido.status === 'cancelado') {
      throw new AppError({
        code: 'CONFLICT',
        status: 409,
        message: 'Este pedido já foi cancelado.',
      });
    }

    const nowIso = new Date().toISOString();
    const updatedPedidoRecord = {
      ...existingPedido,
      status: 'cancelado',
      updatedAt: nowIso,
    };
    db.pedidos[pedidoIndex] = updatedPedidoRecord;

    const todayLocal = getTodayLocalIso();
    const alimentoIndex = (db.alimentos || []).findIndex(
      (item) => Number(item.id) === Number(existingPedido.alimentoId)
    );

    let alimentoAtualizado;
    if (alimentoIndex !== -1) {
      const existingAlimento = db.alimentos[alimentoIndex];
      const restoredQuantidade =
        Math.max(0, Math.trunc(Number(existingAlimento.quantidade) || 0)) +
        Math.max(0, Math.trunc(Number(existingPedido.quantidade) || 0));

      let restoredStatus = existingAlimento.status;
      if (existingAlimento.status !== 'inativo') {
        restoredStatus =
          existingAlimento.dataValidade && existingAlimento.dataValidade < todayLocal
            ? 'vencido'
            : restoredQuantidade > 0
              ? 'disponivel'
              : 'esgotado';
      }

      const updatedAlimentoRecord = {
        ...existingAlimento,
        quantidade: restoredQuantidade,
        status: restoredStatus,
        updatedAt: nowIso,
      };
      db.alimentos[alimentoIndex] = updatedAlimentoRecord;

      alimentoAtualizado = {
        id: Number(updatedAlimentoRecord.id),
        quantidade: updatedAlimentoRecord.quantidade,
        status: updatedAlimentoRecord.status,
      };
    } else {
      alimentoAtualizado = {
        id: Number(existingPedido.alimentoId),
        quantidade: 0,
        status: 'inativo',
      };
    }

    writeDb(db);

    return {
      pedido: hydratePedido(updatedPedidoRecord, db),
      alimentoAtualizado,
    };
  });
}
