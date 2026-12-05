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
  if (filters.apenasDisponiveis !== undefined) {
    query.apenasDisponiveis = Boolean(filters.apenasDisponiveis);
  }
  if (filters.page !== undefined && filters.page !== null) {
    query.page = Number(filters.page);
  }
  if (filters.pageSize !== undefined && filters.pageSize !== null) {
    query.pageSize = Number(filters.pageSize);
  }

  return query;
}

export async function list(filters = {}) {
  return httpClient.get('/alimentos', { query: buildAlimentoListQuery(filters) });
}

export async function getById(id) {
  return httpClient.get(`/alimentos/${id}`);
}

export async function listByEmpresa(empresaId, params = {}) {
  const query = {};
  if (params.page !== undefined && params.page !== null) {
    query.page = Number(params.page);
  }
  if (params.pageSize !== undefined && params.pageSize !== null) {
    query.pageSize = Number(params.pageSize);
  }
  if (params.apenasDisponiveis !== undefined) {
    query.apenasDisponiveis = Boolean(params.apenasDisponiveis);
  }

  return httpClient.get(`/empresas/${empresaId}/alimentos`, { query });
}

export async function create(payload) {
  return httpClient.post('/alimentos', payload);
}

export async function update(id, payload) {
  return httpClient.put(`/alimentos/${id}`, payload);
}

export async function remove(id) {
  return httpClient.del(`/alimentos/${id}`);
}
