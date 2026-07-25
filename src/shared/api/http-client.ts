import { create, isAxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios';

import { ApiError } from './api-error';

type RetryConfig = AxiosRequestConfig & { __retryCount?: number };

export type HttpClientOptions = {
  baseURL: string;
  timeout: number;
  maxRetries?: number;
};

const RETRY_BASE_DELAY_MS = 400;

export function createHttpClient({
  baseURL,
  timeout,
  maxRetries = 2,
}: HttpClientOptions): AxiosInstance {
  const client = create({
    baseURL,
    timeout,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.response.use(
    (response) => response,
    async (rawError: unknown) => {
      const apiError = ApiError.from(rawError);
      const config = isAxiosError(rawError)
        ? (rawError.config as RetryConfig | undefined)
        : undefined;
      const isIdempotent = (config?.method ?? 'get').toLowerCase() === 'get';
      const attempt = config?.__retryCount ?? 0;

      if (config && isIdempotent && apiError.isRetryable && attempt < maxRetries) {
        config.__retryCount = attempt + 1;
        await wait(RETRY_BASE_DELAY_MS * 2 ** attempt);
        return client.request(config);
      }

      return Promise.reject(apiError);
    },
  );

  return client;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
