import type { AxiosInstance } from 'axios';

import { env } from '../config/env';

import { createHttpClient } from './http-client';

let instance: AxiosInstance | null = null;

export function whatsappHttp(): AxiosInstance {
  instance ??= createHttpClient({
    baseURL: env.whatsappApiUrl,
    timeout: env.apiTimeoutMs,
  });
  return instance;
}

export function resetWhatsappHttp(): void {
  instance = null;
}
