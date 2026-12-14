import { httpClient } from '../../httpClient';

export async function list({ busca } = {}) {
  const query = {};
  if (busca && String(busca).trim()) {
    query.busca = String(busca).trim();
  }
  const response = await httpClient.get('/empresas', { query });
  if (Array.isArray(response)) {
    return response;
  }
  return Array.isArray(response?.items) ? response.items : [];
}

export async function getById(id) {
  return httpClient.get(`/empresas/${Number(id)}`);
}
