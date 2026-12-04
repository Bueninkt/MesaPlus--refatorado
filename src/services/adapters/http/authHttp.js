import { httpClient } from '../../httpClient';

export async function login(credentials) {
  const tipo = credentials?.tipo === 'pessoa' ? 'usuario' : credentials?.tipo;
  return httpClient.post('/auth/login', {
    ...credentials,
    tipo,
  });
}

export async function logout() {
  try {
    return await httpClient.post('/auth/logout');
  } catch {
    return { ok: true };
  }
}
