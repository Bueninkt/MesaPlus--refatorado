import { httpClient } from '../../httpClient';

export async function list({ busca } = {}) {
  const query = {};
  if (busca && String(busca).trim()) {
    query.busca = String(busca).trim();
  }
  return httpClient.get('/empresas', { query });
}

export async function getById(id) {
  return httpClient.get(`/empresas/${id}`);
}
