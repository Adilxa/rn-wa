import { AxiosError, AxiosHeaders } from 'axios';

import { ApiError } from './api-error';

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config as never, null, {
    status,
    statusText: '',
    data,
    headers: {},
    config: config as never,
  });
}

describe('ApiError.from', () => {
  it('возвращает тот же экземпляр для ApiError', () => {
    const error = new ApiError('network', 'Нет сети');
    expect(ApiError.from(error)).toBe(error);
  });

  it('распознаёт таймаут', () => {
    const error = new AxiosError('timeout', 'ECONNABORTED');
    const apiError = ApiError.from(error);

    expect(apiError.kind).toBe('timeout');
    expect(apiError.isRetryable).toBe(true);
  });

  it('распознаёт отсутствие ответа как сетевую ошибку', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');
    const apiError = ApiError.from(error);

    expect(apiError.kind).toBe('network');
    expect(apiError.isRetryable).toBe(true);
  });

  it('вытаскивает сообщение сервера из ответа 4xx', () => {
    const apiError = ApiError.from(axiosErrorWith(400, { message: 'Некорректный номер' }));

    expect(apiError.kind).toBe('client');
    expect(apiError.status).toBe(400);
    expect(apiError.message).toBe('Некорректный номер');
    expect(apiError.isRetryable).toBe(false);
  });

  it('5xx считается серверной и повторяемой ошибкой', () => {
    const apiError = ApiError.from(axiosErrorWith(503, ''));

    expect(apiError.kind).toBe('server');
    expect(apiError.isRetryable).toBe(true);
  });

  it('оборачивает обычные ошибки', () => {
    const apiError = ApiError.from(new Error('что-то сломалось'));

    expect(apiError.kind).toBe('unknown');
    expect(apiError.message).toBe('что-то сломалось');
  });

  it('оборачивает не-ошибки', () => {
    const apiError = ApiError.from('строка');

    expect(apiError.kind).toBe('unknown');
    expect(apiError.details).toBe('строка');
  });
});
