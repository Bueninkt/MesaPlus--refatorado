import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/perfilMock';
import * as httpAdapter from './adapters/http/perfilHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const perfilService = {
  getProfile: (tipo, id) => adapter.getProfile(tipo, id),
  updateProfile: (tipo, id, payload) => adapter.updateProfile(tipo, id, payload),
};
