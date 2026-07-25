export const WHATSAPP_STATUSES = [
  'DISCONNECTED',
  'CONNECTING',
  'QR_READY',
  'AUTHENTICATING',
  'CONNECTED',
  'FAILED',
] as const;

export type WhatsAppStatus = (typeof WHATSAPP_STATUSES)[number];

export type WhatsAppAccount = {
  id: string;
  name: string;
  phoneNumber: string | null;
  status: WhatsAppStatus;
  clientStatus: WhatsAppStatus | null;
  hasActiveClient: boolean;
  useLimits: boolean;
};

export type SendMessageInput = {
  accountId: string;
  to: string;
  message: string;
};

export type SendMessageResult = {
  success: boolean;
  queued: boolean;
  messageId: string | null;
  jobId: string | null;
  queuePosition: number | null;
  message: string | null;
};
