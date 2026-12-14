import { httpClient } from '../../httpClient';

export async function list({ page = 1, pageSize = 6 } = {}) {
  return httpClient.get('/favoritos', {
    query: {
      page: Number(page),
      pageSize: Number(pageSize),
    },
  });
}

export async function add({ empresaId } = {}) {
  return httpClient.post('/favoritos', {
    empresaId: Number(empresaId),
  });
}

export async function remove(favoritoId) {
  const numericId = Number(favoritoId);
  const res = await httpClient.del(`/favoritos/${numericId}`);
  return res ?? { removed: true, id: numericId };
}

export async function check(empresaId) {
  const numericEmpresaId = Number(empresaId);
  const response = await httpClient.get('/favoritos', {
    query: { empresaId: numericEmpresaId },
  });

  if (response && typeof response.favorited === 'boolean') {
    return {
      favorited: response.favorited,
      favoritoId: response.favoritoId ?? null,
    };
  }

  const items = Array.isArray(response?.items)
    ? response.items
    : Array.isArray(response)
      ? response
      : [];
  const match = items.find((item) => Number(item.empresaId) === numericEmpresaId);

  return {
    favorited: Boolean(match),
    favoritoId: match ? Number(match.id) : null,
  };
}
