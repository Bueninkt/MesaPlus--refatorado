import { env } from '../config/env';
import * as httpAdapter from './adapters/http/favoritosHttp';
import * as mockAdapter from './adapters/mock/favoritosMock';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const favoritosService = {
  list: (params) => adapter.list(params),
  add: (payload) => adapter.add(payload),
  remove: (favoritoId) => adapter.remove(favoritoId),
  check: (empresaId) => adapter.check(empresaId),
};
