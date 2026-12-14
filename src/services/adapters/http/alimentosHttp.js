import { httpClient } from '../../httpClient';

function buildAlimentoListQuery(filters = {}) {
  const query = {};

  if (filters.categoriaId !== undefined && filters.categoriaId !== null && filters.categoriaId !== '') {
    query.categoriaId = Number(filters.categoriaId);
  }
  if (filters.empresaId !== undefined && filters.empresaId !== null && filters.empresaId !== '') {
    query.empresaId = Number(filters.empresaId);
  }
  if (filters.dataValidadeAte && String(filters.dataValidadeAte).trim()) {
    query.dataValidadeAte = String(filters.dataValidadeAte).trim();
  }
  if (filters.busca && String(filters.busca).trim()) {
    query.busca = String(filters.busca).trim();
  }

  query.apenasDisponiveis =
    filters.apenasDisponiveis !== undefined ? Boolean(filters.apenasDisponiveis) : true;

  if (filters.page !== undefined && filters.page !== null && filters.page !== '') {
    query.page = Number(filters.page);
  }
  if (filters.pageSize !== undefined && filters.pageSize !== null && filters.pageSize !== '') {
    query.pageSize = Number(filters.pageSize);
  }

  return query;
}

function normalizeMedia(imagem) {
  if (!imagem || typeof imagem !== 'object' || !imagem.url || !imagem.publicId) {
    return null;
  }
  return {
    url: String(imagem.url),
    publicId: String(imagem.publicId),
  };
}

export async function list(filters = {}) {
  return httpClient.get('/alimentos', { query: buildAlimentoListQuery(filters) });
}

export async function getById(id) {
  return httpClient.get(`/alimentos/${Number(id)}`);
}

export async function listByEmpresa(empresaId, params = {}) {
  const query = {
    page: Number(params.page ?? 1),
    pageSize: Number(params.pageSize ?? 10),
    apenasDisponiveis: Boolean(params.apenasDisponiveis ?? false),
  };

  return httpClient.get(`/empresas/${Number(empresaId)}/alimentos`, { query });
}

export async function create(payload = {}) {
  const body = {
    nome: String(payload.nome ?? '').trim(),
    descricao: String(payload.descricao ?? '').trim(),
    dataValidade: String(payload.dataValidade ?? '').trim(),
    quantidade: Math.trunc(Number(payload.quantidade ?? 0)),
    peso: Math.round(Number(payload.peso ?? 0) * 100) / 100,
    tipoPesoId: Number(payload.tipoPesoId),
    categoriaIds: Array.isArray(payload.categoriaIds)
      ? Array.from(new Set(payload.categoriaIds.map(Number)))
      : [],
    imagem: normalizeMedia(payload.imagem),
  };

  return httpClient.post('/alimentos', body);
}

export async function update(id, payload = {}) {
  const body = {};

  if (payload.nome !== undefined) body.nome = String(payload.nome).trim();
  if (payload.descricao !== undefined) body.descricao = String(payload.descricao).trim();
  if (payload.dataValidade !== undefined) body.dataValidade = String(payload.dataValidade).trim();
  if (payload.quantidade !== undefined) body.quantidade = Math.trunc(Number(payload.quantidade));
  if (payload.peso !== undefined) body.peso = Math.round(Number(payload.peso) * 100) / 100;
  if (payload.tipoPesoId !== undefined) body.tipoPesoId = Number(payload.tipoPesoId);
  if (payload.categoriaIds !== undefined) {
    body.categoriaIds = Array.isArray(payload.categoriaIds)
      ? Array.from(new Set(payload.categoriaIds.map(Number)))
      : [];
  }
  if (payload.imagem !== undefined) body.imagem = normalizeMedia(payload.imagem);
  if (payload.status !== undefined) body.status = payload.status;

  return httpClient.put(`/alimentos/${Number(id)}`, body);
}

export async function remove(id) {
  const numericId = Number(id);
  const res = await httpClient.del(`/alimentos/${numericId}`);
  return res ?? { removed: true, id: numericId };
}
