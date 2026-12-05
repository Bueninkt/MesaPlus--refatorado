import { httpClient } from '../../httpClient';
import { unmaskDigits } from '../../../utils/masks';

const RESOURCE_BY_ROLE = {
  usuario: '/usuarios',
  empresa: '/empresas',
  ong: '/ongs',
};

export async function getProfile(tipo, id) {
  return httpClient.get(`${RESOURCE_BY_ROLE[tipo]}/${id}`);
}

export async function updateProfile(tipo, id, payload = {}) {
  const body = {
    nome: String(payload.nome ?? '').trim(),
    email: String(payload.email ?? '').trim(),
    telefone: unmaskDigits(payload.telefone),
    foto: payload.foto ?? null,
  };
  if (tipo === 'empresa') {
    body.endereco = String(payload.endereco ?? '').trim();
  }
  return httpClient.put(`${RESOURCE_BY_ROLE[tipo]}/${id}`, body);
}
