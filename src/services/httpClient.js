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
    const token = typeof parsed?.token === 'string' ? parsed.token.trim() : '';
    return token || null;
  } catch {
    return null;
  }
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost';
  const url = new URL(`${env.apiUrl}${normalizedPath}`, origin);

  if (query && typeof query === 'object') {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      if (typeof value === 'number' && Number.isNaN(value)) return;
      url.searchParams.set(key, String(value));
    });
  }

  return url.toString();
}

function hasHeaderCaseInsensitive(headers, targetName) {
  const lower = targetName.toLowerCase();
  return Object.keys(headers).some((key) => key.toLowerCase() === lower);
}

function deleteHeaderCaseInsensitive(headers, targetName) {
  const lower = targetName.toLowerCase();
  Object.keys(headers).forEach((key) => {
    if (key.toLowerCase() === lower) {
      delete headers[key];
    }
  });
}

/**
 * request(path, options)
 * @param {string} path - Caminho relativo ao env.apiUrl (ex: '/alimentos')
 * @param {{
 *   method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
 *   query?: Record<string, string | number | boolean | null | undefined>,
 *   body?: Object | FormData | string,
 *   headers?: Record<string, string>,
 *   timeoutMs?: number,
 *   skipAuth?: boolean,
 *   skipUnauthorizedEvent?: boolean
 * }} [options]
 */
export async function request(
  path,
  {
    method = 'GET',
    body,
    headers = {},
    query,
    timeoutMs = env.apiTimeoutMs,
    skipAuth = false,
    skipUnauthorizedEvent = false,
  } = {}
) {
  const effectiveTimeout =
    Number.isFinite(Number(timeoutMs)) && Number(timeoutMs) > 0
      ? Number(timeoutMs)
      : env.apiTimeoutMs;
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), effectiveTimeout);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = { ...headers };

  let hadAuthToken = hasHeaderCaseInsensitive(requestHeaders, 'Authorization');
  if (!skipAuth && !hadAuthToken) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
      hadAuthToken = true;
    }
  }

  let serializedBody = body;
  if (isFormData) {
    deleteHeaderCaseInsensitive(requestHeaders, 'Content-Type');
  } else if (body !== undefined && body !== null && typeof body !== 'string') {
    if (!hasHeaderCaseInsensitive(requestHeaders, 'Content-Type')) {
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

    const isEmptyStatus = response.status === 204 || response.status === 205;
    const rawText = isEmptyStatus ? '' : await response.text().catch(() => '');
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    let data = null;
    if (rawText) {
      if (isJson) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      } else {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = rawText;
        }
      }
    }

    if (!response.ok) {
      if (
        response.status === 401 &&
        !skipUnauthorizedEvent &&
        hadAuthToken &&
        typeof window !== 'undefined'
      ) {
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

    return isEmptyStatus || rawText === '' ? null : data;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      throw new AppError({
        code: 'TIMEOUT',
        status: 408,
        message:
          'O servidor demorou para responder. Se ele estiver iniciando, aguarde alguns segundos e tente novamente.',
      });
    }

    throw new AppError({
      code: 'NETWORK_ERROR',
      status: 0,
      message: 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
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
