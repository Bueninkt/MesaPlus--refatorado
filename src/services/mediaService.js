import { env } from '../config/env';
import * as mockAdapter from './adapters/mock/mediaMock';
import * as httpAdapter from './adapters/http/mediaHttp';

const adapter = env.useMocks ? mockAdapter : httpAdapter;

export const mediaService = {
  uploadImage: (file, options) => adapter.uploadImage(file, options),
  removeImage: (publicId) => adapter.removeImage(publicId),
};
