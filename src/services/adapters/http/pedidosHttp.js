import { httpClient } from '../../httpClient';

export async function list({ page = 1, pageSize = 4, incluirCancelados = false } = {}) {
  return httpClient.get('/pedidos', {
    query: {
      page: Number(page),
      pageSize: Number(pageSize),
      incluirCancelados: Boolean(incluirCancelados),
    },
  });
}

export async function create({ alimentoId, quantidade } = {}) {
  return httpClient.post('/pedidos', {
    alimentoId: Number(alimentoId),
    quantidade: Number(quantidade),
  });
}

export async function cancel(pedidoId) {
  return httpClient.del(`/pedidos/${Number(pedidoId)}`);
}
