import { readDb, withDelay } from '../../mockStorage';

export async function listCategorias() {
  return withDelay(() => {
    const db = readDb();
    return structuredClone(db.categorias || []);
  });
}

export async function listTiposPeso() {
  return withDelay(() => {
    const db = readDb();
    return structuredClone(db.tiposPeso || []);
  });
}
