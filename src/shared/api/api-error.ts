import { isAxiosError } from 'axios';

export type ApiErrorKind = 'network' | 'timeout' | 'client' | 'server' | 'unknown';

const MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Нет соединения с сервером. Проверьте интернет и попробуйте снова.',
  timeout: 'Сервер не ответил вовремя. Попробуйте ещё раз.',
  client: 'Запрос отклонён сервером.',
  server: 'На сервере произошла ошибка. Повторите попытку позже.',
  unknown: 'Что-то пошло не так.',
};

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly details?: unknown;

  constructor(kind: ApiErrorKind, message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.details = details;
  }

  get isRetryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server';
  }

  static from(error: unknown): ApiError {
    if (error instanceof ApiError) {
      return error;
    }

    if (isAxiosError(error)) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        return new ApiError('timeout', MESSAGES.timeout, undefined, error.toJSON());
      }

      const status = error.response?.status;
      if (status === undefined) {
        return new ApiError('network', MESSAGES.network, undefined, error.toJSON());
      }

      const serverMessage = extractServerMessage(error.response?.data);
      const kind: ApiErrorKind = status >= 500 ? 'server' : 'client';
      return new ApiError(kind, serverMessage ?? MESSAGES[kind], status, error.response?.data);
    }

    if (error instanceof Error) {
      return new ApiError('unknown', error.message || MESSAGES.unknown);
    }

    return new ApiError('unknown', MESSAGES.unknown, undefined, error);
  }
}

function extractServerMessage(data: unknown): string | null {
  if (typeof data === 'string' && data.trim().length > 0) {
    return data;
  }
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    for (const key of ['message', 'error', 'detail'] as const) {
      const value = record[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value;
      }
    }
  }
  return null;
}
