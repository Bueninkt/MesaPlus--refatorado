import { env } from '../config/env';
import { createSeedData } from '../mocks/seedData';
import { AppError } from '../utils/errors';

export const DB_STORAGE_KEY = 'mesaplus_v2_db_v1';
export const SESSION_STORAGE_KEY = 'mesaplus_v2_session';

let memoryDbFallback = null;

function isLocalStorageAvailable() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readDb() {
  if (!isLocalStorageAvailable()) {
    if (!memoryDbFallback) {
      memoryDbFallback = createSeedData();
    }
    return structuredClone(memoryDbFallback);
  }

  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      const seed = createSeedData();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }

    return parsed;
  } catch {
    const seed = createSeedData();
    try {
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
    } catch {
      memoryDbFallback = seed;
    }
    return seed;
  }
}

export function writeDb(nextDb) {
  if (!isLocalStorageAvailable()) {
    memoryDbFallback = structuredClone(nextDb);
    return nextDb;
  }

  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(nextDb));
    return nextDb;
  } catch (error) {
    throw new AppError({
      code: 'STORAGE_QUOTA_EXCEEDED',
      status: 500,
      message: 'Não foi possível salvar os dados localmente (espaço de armazenamento excedido).',
      fieldErrors: { storage: error?.message || 'QuotaExceededError' },
    });
  }
}

export function nextId(collection) {
  if (!Array.isArray(collection) || collection.length === 0) {
    return 1;
  }

  const maxId = collection.reduce((max, item) => {
    const currentId = Number(item?.id) || 0;
    return currentId > max ? currentId : max;
  }, 0);

  return maxId + 1;
}

export async function withDelay(fn, delayMs = env.mockDelayMs) {
  const wait = Number(delayMs);
  if (Number.isFinite(wait) && wait > 0) {
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  return fn();
}

export function resetMockDb() {
  const seed = createSeedData();
  writeDb(seed);
  return seed;
}
