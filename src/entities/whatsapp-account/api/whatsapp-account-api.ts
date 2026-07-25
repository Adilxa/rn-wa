import { ApiError, whatsappHttp } from '@/shared/api';
import { env } from '@/shared/config';
import { toWhatsAppRecipient } from '@/shared/lib';

import {
  WHATSAPP_STATUSES,
  type SendMessageInput,
  type SendMessageResult,
  type WhatsAppAccount,
  type WhatsAppStatus,
} from '../model/types';

const MAX_MESSAGE_LENGTH = 4096;

function asStatus(value: unknown): WhatsAppStatus | null {
  return typeof value === 'string' && (WHATSAPP_STATUSES as readonly string[]).includes(value)
    ? (value as WhatsAppStatus)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function toAccount(raw: unknown): WhatsAppAccount | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  const id = asString(record.id);
  if (!id) return null;

  return {
    id,
    name: asString(record.name) ?? 'Без названия',
    phoneNumber: asString(record.phoneNumber),
    status: asStatus(record.status) ?? 'DISCONNECTED',
    clientStatus: asStatus(record.clientStatus),
    hasActiveClient: record.hasActiveClient === true,
    useLimits: record.useLimits === true,
  };
}

export const whatsappAccountApi = {
  async list(): Promise<WhatsAppAccount[]> {
    const { data } = await whatsappHttp().get<unknown>('/api/accounts');
    if (!Array.isArray(data)) {
      throw new ApiError('server', 'Сервер вернул неожиданный формат списка аккаунтов');
    }
    return data.map(toAccount).filter((account): account is WhatsAppAccount => account !== null);
  },

  async connect(accountId: string): Promise<{ success: boolean; message: string }> {
    const { data } = await whatsappHttp().post<unknown>(`/api/accounts/${accountId}/connect`);
    const record = (data ?? {}) as Record<string, unknown>;
    return {
      success: record.success === true,
      message: asString(record.message) ?? 'Инициализация клиента запущена',
    };
  },

  async sendMessage({ accountId, to, message }: SendMessageInput): Promise<SendMessageResult> {
    const recipient = toWhatsAppRecipient(to);
    if (recipient.length === 0) {
      throw new ApiError('client', 'Не указан номер получателя');
    }
    const text = message.trim();
    if (text.length === 0) {
      throw new ApiError('client', 'Сообщение не может быть пустым');
    }
    if (text.length > MAX_MESSAGE_LENGTH) {
      throw new ApiError('client', `Сообщение длиннее ${MAX_MESSAGE_LENGTH} символов`);
    }

    const { data } = await whatsappHttp().post<unknown>('/api/messages/send', {
      accountId,
      to: recipient,
      message: text,
    });

    const record = (data ?? {}) as Record<string, unknown>;
    const result: SendMessageResult = {
      success: record.success === true,
      queued: record.queued === true,
      messageId: asString(record.messageId),
      jobId: asString(record.jobId),
      queuePosition: typeof record.queuePosition === 'number' ? record.queuePosition : null,
      message: asString(record.message),
    };

    if (!result.success && !result.queued) {
      throw new ApiError('server', result.message ?? 'Сервис не принял сообщение в отправку');
    }

    return result;
  },

  qrUrl(accountId: string): string {
    return `${env.whatsappApiUrl}/qr/${accountId}`;
  },
};
