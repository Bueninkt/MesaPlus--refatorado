import { AppError } from '../../../utils/errors';
import { unmaskDigits } from '../../../utils/masks';
import { httpClient } from '../../httpClient';

const RESOURCE_BY_ROLE = {
  usuario: '/usuarios',
  empresa: '/empresas',
  ong: '/ongs',
};

function normalizeRole(tipo) {
  return tipo === 'pessoa' ? 'usuario' : tipo;
}

function getResource(tipo) {
  const role = normalizeRole(tipo);
  const resource = RESOURCE_BY_ROLE[role];
  if (!resource) {
    throw new AppError({
      code: 'NOT_FOUND',
      status: 404,
      message: 'Perfil não encontrado.',
    });
  }
  return { role, resource };
}

function sanitizeProfile(record, fallbackRole) {
  if (!record || typeof record !== 'object') return record;
  const { senha: _senha, senhaHash: _senhaHash, ...safe } = record;
  return {
    ...safe,
    tipo: normalizeRole(safe.tipo || fallbackRole),
    foto: safe.foto ?? null,
  };
}

function normalizeFoto(foto) {
  if (!foto || typeof foto !== 'object' || !foto.url || !foto.publicId) {
    return null;
  }
  return {
    url: String(foto.url),
    publicId: String(foto.publicId),
  };
}

export async function getProfile(tipo, id) {
  const { role, resource } = getResource(tipo);
  const data = await httpClient.get(`${resource}/${Number(id)}`);
  return sanitizeProfile(data, role);
}

export async function updateProfile(tipo, id, payload = {}) {
  const { role, resource } = getResource(tipo);
  // Campos imutáveis ou sensíveis (senha, senhaHash, cpf, cnpjMei) nunca são enviados neste endpoint
  const body = {
    nome: String(payload.nome ?? '').trim(),
    email: String(payload.email ?? '').trim().toLowerCase(),
    telefone: unmaskDigits(payload.telefone),
    foto: normalizeFoto(payload.foto),
  };

  if (role === 'empresa') {
    body.endereco = String(payload.endereco ?? '').trim();
  }

  const data = await httpClient.put(`${resource}/${Number(id)}`, body);
  return sanitizeProfile(data, role);
}
