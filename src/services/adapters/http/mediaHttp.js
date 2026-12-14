import { AppError } from '../../../utils/errors';
import { httpClient } from '../../httpClient';

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const UPLOAD_TIMEOUT_MS = 90000;

export async function uploadImage(file, options = {}) {
  if (!file || typeof file !== 'object') {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Nenhum arquivo de imagem foi selecionado.',
    });
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new AppError({
      code: 'INVALID_FILE_TYPE',
      status: 422,
      message: 'Formato inválido. Envie apenas imagens PNG, JPEG ou WEBP.',
    });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new AppError({
      code: 'FILE_TOO_LARGE',
      status: 422,
      message: 'A imagem excede o limite máximo de 5 MB.',
    });
  }

  const folder =
    typeof options === 'string'
      ? options.trim()
      : options?.folder
        ? String(options.folder).trim()
        : '';

  const formData = new FormData();
  formData.append('file', file);
  if (folder) {
    formData.append('folder', folder);
  }

  return httpClient.post('/uploads/imagem', formData, {
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });
}

export async function removeImage(publicId) {
  if (!publicId || typeof publicId !== 'string' || !publicId.trim()) {
    throw new AppError({
      code: 'VALIDATION_ERROR',
      status: 400,
      message: 'Identificador da imagem inválido para remoção.',
    });
  }

  const normalizedId = publicId.trim();
  const res = await httpClient.del('/uploads/imagem', {
    query: { publicId: normalizedId },
  });
  return res ?? { removed: true, publicId: normalizedId };
}
