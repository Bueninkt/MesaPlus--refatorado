import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/alimentosMock';
import * as httpAdapter from './adapters/http/alimentosHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const alimentosService = {
  list: (filters) => adapter.list(filters),
  getById: (id) => adapter.getById(id),
  listByEmpresa: (empresaId, params) => adapter.listByEmpresa(empresaId, params),
  create: (payload) => adapter.create(payload),
  update: (id, payload) => adapter.update(id, payload),
  remove: (id) => adapter.remove(id),
};
