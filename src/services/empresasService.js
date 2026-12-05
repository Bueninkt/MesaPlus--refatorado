import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/empresasMock';
import * as httpAdapter from './adapters/http/empresasHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const empresasService = {
  list: (params) => adapter.list(params),
  getById: (id) => adapter.getById(id),
};
