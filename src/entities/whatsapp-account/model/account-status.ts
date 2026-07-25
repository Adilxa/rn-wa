import { type StatusTone } from '@/shared/ui';

import { type WhatsAppAccount, type WhatsAppStatus } from './types';

export const WHATSAPP_STATUS_LABELS: Record<WhatsAppStatus, string> = {
  DISCONNECTED: 'Отключён',
  CONNECTING: 'Подключается',
  QR_READY: 'Ожидает QR',
  AUTHENTICATING: 'Авторизация',
  CONNECTED: 'Подключён',
  FAILED: 'Сбой',
};

export const WHATSAPP_STATUS_TONES: Record<WhatsAppStatus, StatusTone> = {
  DISCONNECTED: 'neutral',
  CONNECTING: 'info',
  QR_READY: 'warning',
  AUTHENTICATING: 'info',
  CONNECTED: 'success',
  FAILED: 'danger',
};

export function isAccountReadyToSend(account: WhatsAppAccount | null | undefined): boolean {
  if (!account) return false;
  return account.clientStatus === 'CONNECTED' && account.hasActiveClient;
}

export function isTransitionalStatus(status: WhatsAppStatus): boolean {
  return status === 'CONNECTING' || status === 'QR_READY' || status === 'AUTHENTICATING';
}
