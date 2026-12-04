import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/catalogoAuxMock';
import * as httpAdapter from './adapters/http/catalogoAuxHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const catalogoAuxService = {
  listCategorias: () => adapter.listCategorias(),
  listTiposPeso: () => adapter.listTiposPeso(),
};
