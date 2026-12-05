import { AppError } from '../../../utils/errors';
import { withDelay } from '../../mockStorage';

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION_PX = 600;
const COMPRESSION_QUALITY = 0.65;

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(
        new AppError({
          code: 'IMAGE_READ_ERROR',
          status: 400,
          message: 'Não foi possível ler o arquivo de imagem selecionado.',
        })
      );
    reader.readAsDataURL(file);
  });
}

function resizeImageDataUrl(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      const scale = Math.min(1, MAX_DIMENSION_PX / Math.max(width, height));
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(
          new AppError({
            code: 'IMAGE_COMPRESS_ERROR',
            status: 500,
            message: 'Não foi possível comprimir a imagem no navegador.',
          })
        );
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      let compressed = canvas.toDataURL('image/webp', COMPRESSION_QUALITY);
      if (!compressed.startsWith('data:image/webp')) {
        compressed = canvas.toDataURL('image/jpeg', COMPRESSION_QUALITY);
      }
      resolve(compressed);
    };
    img.onerror = () =>
      reject(
        new AppError({
          code: 'INVALID_IMAGE',
          status: 400,
          message: 'O arquivo selecionado não é uma imagem válida.',
        })
      );
    img.src = dataUrl;
  });
}

export async function uploadImage(file, options = {}) {
  return withDelay(async () => {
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

    const rawDataUrl = await readFileAsDataUrl(file);
    const resizedUrl = await resizeImageDataUrl(rawDataUrl);

    const folder = String(options.folder || 'geral')
      .trim()
      .replace(/[^a-zA-Z0-9/_-]/g, '') || 'geral';
    const rand = Math.random().toString(36).slice(2, 8);
    const publicId = `mesaplus/mock/${folder}/${Date.now()}-${rand}`;

    return {
      url: resizedUrl,
      publicId,
    };
  });
}

export async function removeImage(publicId) {
  return withDelay(() => {
    if (!publicId || typeof publicId !== 'string') {
      throw new AppError({
        code: 'VALIDATION_ERROR',
        status: 400,
        message: 'Identificador da imagem inválido para remoção.',
      });
    }

    return {
      removed: true,
      publicId,
    };
  });
}
