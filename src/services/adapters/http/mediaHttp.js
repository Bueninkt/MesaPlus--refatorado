import { httpClient } from '../../httpClient';

export async function uploadImage(file, options = {}) {
  const formData = new FormData();
  formData.append('file', file);
  if (options.folder) {
    formData.append('folder', options.folder);
  }

  return httpClient.post('/uploads/imagem', formData);
}

export async function removeImage(publicId) {
  return httpClient.del(`/uploads/imagem/${encodeURIComponent(publicId)}`);
}
