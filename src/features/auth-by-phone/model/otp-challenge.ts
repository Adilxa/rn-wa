import { type Role } from '@/entities/session';
import { createId, createNumericCode, normalizePhone } from '@/shared/lib';

export const OTP_CODE_LENGTH = 6;
export const OTP_TTL_MS = 120_000;
export const OTP_MAX_ATTEMPTS = 3;
export const OTP_RESEND_COOLDOWN_MS = 45_000;

export type OtpChallenge = {
  id: string;
  phone: string;
  code: string;
  claimedRole: Role;
  createdAt: number;
  expiresAt: number;
  attemptsLeft: number;
  lastSentAt: number;
};

export type OtpVerifyResult =
  | { ok: true; challenge: OtpChallenge }
  | {
      ok: false;
      reason: 'expired' | 'invalid' | 'blocked';
      message: string;
      challenge: OtpChallenge;
    };

type CreateChallengeInput = {
  phone: string;
  claimedRole: Role;
  now?: number;
  code?: string;
};

export function createChallenge({
  phone,
  claimedRole,
  now = Date.now(),
  code = createNumericCode(OTP_CODE_LENGTH),
}: CreateChallengeInput): OtpChallenge {
  return {
    id: createId('otp'),
    phone: normalizePhone(phone),
    code,
    claimedRole,
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
    attemptsLeft: OTP_MAX_ATTEMPTS,
    lastSentAt: now,
  };
}

export function verifyChallenge(
  challenge: OtpChallenge,
  input: string,
  now: number = Date.now(),
): OtpVerifyResult {
  if (challenge.attemptsLeft <= 0) {
    return {
      ok: false,
      reason: 'blocked',
      message: 'Превышено число попыток. Запросите новый код.',
      challenge,
    };
  }

  if (now >= challenge.expiresAt) {
    return {
      ok: false,
      reason: 'expired',
      message: 'Срок действия кода истёк. Запросите новый.',
      challenge: { ...challenge, attemptsLeft: 0 },
    };
  }

  if (input.trim() !== challenge.code) {
    const attemptsLeft = challenge.attemptsLeft - 1;
    return {
      ok: false,
      reason: attemptsLeft <= 0 ? 'blocked' : 'invalid',
      message:
        attemptsLeft <= 0
          ? 'Превышено число попыток. Запросите новый код.'
          : `Неверный код. Осталось попыток: ${attemptsLeft}.`,
      challenge: { ...challenge, attemptsLeft },
    };
  }

  return { ok: true, challenge };
}

export function markResent(
  challenge: OtpChallenge,
  now: number = Date.now(),
  code: string = createNumericCode(OTP_CODE_LENGTH),
): OtpChallenge {
  return {
    ...challenge,
    code,
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
    attemptsLeft: OTP_MAX_ATTEMPTS,
    lastSentAt: now,
  };
}

export function resendCooldownLeftMs(challenge: OtpChallenge, now: number = Date.now()): number {
  return Math.max(0, challenge.lastSentAt + OTP_RESEND_COOLDOWN_MS - now);
}

export function canResend(challenge: OtpChallenge, now: number = Date.now()): boolean {
  return resendCooldownLeftMs(challenge, now) === 0;
}

export function buildOtpMessage(code: string): string {
  return `Pulse Console: код подтверждения ${code}. Никому не сообщайте его. Код действует 2 минуты.`;
}
