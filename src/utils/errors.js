export class AppError extends Error {
  /**
   * @param {Object} params
   * @param {string} [params.code]
   * @param {number} [params.status]
   * @param {string} params.message
   * @param {Record<string, string>} [params.fieldErrors]
   */
  constructor({ code = 'UNKNOWN_ERROR', status = 500, message, fieldErrors } = {}) {
    super(message || 'Ocorreu um erro inesperado.');
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    if (fieldErrors) {
      this.fieldErrors = fieldErrors;
    }
  }
}

export function isAppError(error) {
  return (
    error instanceof AppError ||
    (Boolean(error) &&
      typeof error === 'object' &&
      error.name === 'AppError' &&
      typeof error.code === 'string')
  );
}

export function normalizeError(error, fallbackMessage = 'Ocorreu um erro inesperado.') {
  if (isAppError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError({
      code: 'UNKNOWN_ERROR',
      status: 500,
      message: error.message || fallbackMessage,
    });
  }

  return new AppError({
    code: 'UNKNOWN_ERROR',
    status: 500,
    message: typeof error === 'string' && error.trim() ? error : fallbackMessage,
  });
}
