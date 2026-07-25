export const KG_COUNTRY_CODE = '996';
export const KG_NATIONAL_LENGTH = 9;

/** Мобильные диапазоны КР: 2xx, 5xx, 7xx, 9xx. Городские 3xx и 6xx WhatsApp не принимают. */
const KG_MOBILE_FIRST_DIGITS = new Set(['2', '5', '7', '9']);

const WHATSAPP_JID_SUFFIX = '@s.whatsapp.net';

export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, '');
}

/**
 * Приводит любой ввод к 9-значному национальному номеру КР.
 * Принимает `996 XXX XXX XXX`, `0XXX XXX XXX` и `XXX XXX XXX`.
 */
export function toKgNational(raw: string): string | null {
  const digits = normalizePhone(raw);

  let national: string | null = null;
  if (digits.length === KG_NATIONAL_LENGTH) {
    national = digits;
  } else if (digits.length === KG_NATIONAL_LENGTH + 1 && digits.startsWith('0')) {
    national = digits.slice(1);
  } else if (
    digits.length === KG_NATIONAL_LENGTH + KG_COUNTRY_CODE.length &&
    digits.startsWith(KG_COUNTRY_CODE)
  ) {
    national = digits.slice(KG_COUNTRY_CODE.length);
  }

  if (national === null) return null;

  const first = national[0];
  return first !== undefined && KG_MOBILE_FIRST_DIGITS.has(first) ? national : null;
}

export function isValidPhone(raw: string): boolean {
  return toKgNational(raw) !== null;
}

export function toKgE164Digits(raw: string): string | null {
  const national = toKgNational(raw);
  return national === null ? null : `${KG_COUNTRY_CODE}${national}`;
}

export function toWhatsAppRecipient(raw: string): string {
  if (raw.endsWith(WHATSAPP_JID_SUFFIX)) {
    return raw;
  }
  return toKgE164Digits(raw) ?? normalizePhone(raw);
}

export function formatPhone(raw: string): string {
  const national = toKgNational(raw);
  if (national === null) {
    const digits = normalizePhone(raw);
    return digits.length > 0 ? `+${digits}` : '';
  }
  return `+${KG_COUNTRY_CODE} ${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
}

export function maskPhone(raw: string): string {
  const national = toKgNational(raw);
  if (national === null) {
    return formatPhone(raw);
  }
  return `+${KG_COUNTRY_CODE} ${national.slice(0, 3)} ••• ${national.slice(6)}`;
}
