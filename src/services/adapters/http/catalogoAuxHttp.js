import { httpClient } from '../../httpClient';

export async function listCategorias() {
  return httpClient.get('/categorias');
}

export async function listTiposPeso() {
  return httpClient.get('/tipos-peso');
}
