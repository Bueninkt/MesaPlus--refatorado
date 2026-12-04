import { env } from '../config/env';
import { AppError } from '../utils/errors';
import { SESSION_STORAGE_KEY } from './mockStorage';

function getStoredToken() {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.token || null;
  } catch {
    return null;
  }
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${env.apiUrl}${normalizedPath}`, window.location.origin);

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function request(
  path,
  { method = 'GET', body, headers = {}, query, timeoutMs = 15000 } = {}
) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = { ...headers };

  const token = getStoredToken();
  if (token && !requestHeaders.Authorization) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let serializedBody = body;
  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    if (!requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json';
    }
    serializedBody = JSON.stringify(body);
  }

  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers: requestHeaders,
      body: method === 'GET' || method === 'HEAD' ? undefined : serializedBody,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

    if (!response.ok) {
      if (response.status === 401 && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('mesaplus:unauthorized'));
      }

      const payload = data && typeof data === 'object' ? data : {};
      throw new AppError({
        code: payload.code || `HTTP_${response.status}`,
        status: response.status,
        message: payload.message || `Erro na requisição (${response.status}).`,
        fieldErrors: payload.fieldErrors,
      });
    }

    return data;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new AppError({
        code: 'TIMEOUT',
        status: 408,
        message: 'A requisição excedeu o tempo limite. Tente novamente.',
      });
    }

    throw new AppError({
      code: 'NETWORK_ERROR',
      status: 0,
      message: 'Não foi possível conectar ao servidor. Verifique sua conexão.',
    });
  } finally {
    clearTimeout(timerId);
  }
}

export const httpClient = {
  request,
  get: (path, options = {}) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options = {}) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options = {}) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options = {}) => request(path, { ...options, method: 'PATCH', body }),
  del: (path, options = {}) => request(path, { ...options, method: 'DELETE' }),
};
