import { env } from '../config/env';
import * as httpAdapter from './adapters/http/pedidosHttp';
import * as mockAdapter from './adapters/mock/pedidosMock';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const pedidosService = {
  list: (params) => adapter.list(params),
  create: (payload) => adapter.create(payload),
  cancel: (pedidoId) => adapter.cancel(pedidoId),
};
