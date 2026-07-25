const DEFAULT_API_URL = 'https://ilovesanzhar.click';
const DEFAULT_TIMEOUT_MS = 15_000;

function readNumber(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function readString(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export const env = {
  whatsappApiUrl: readString(process.env.EXPO_PUBLIC_WHATSAPP_API_URL, DEFAULT_API_URL),
  whatsappAccountId: readString(process.env.EXPO_PUBLIC_WHATSAPP_ACCOUNT_ID, ''),
  apiTimeoutMs: readNumber(process.env.EXPO_PUBLIC_API_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
} as const;

export const isWhatsappConfigured = env.whatsappAccountId.length > 0;
