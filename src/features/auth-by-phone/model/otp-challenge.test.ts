import {
  buildOtpMessage,
  canResend,
  createChallenge,
  markResent,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  resendCooldownLeftMs,
  verifyChallenge,
} from './otp-challenge';

const NOW = Date.UTC(2026, 6, 25, 10, 0, 0);

function challengeAt(now = NOW) {
  return createChallenge({
    phone: '+996 (700) 123-456',
    claimedRole: 'manager',
    now,
    code: '123456',
  });
}

describe('createChallenge', () => {
  it('нормализует номер и задаёт срок жизни кода', () => {
    const challenge = challengeAt();

    expect(challenge.phone).toBe('996700123456');
    expect(challenge.attemptsLeft).toBe(OTP_MAX_ATTEMPTS);
    expect(challenge.expiresAt).toBe(NOW + OTP_TTL_MS);
  });

  it('генерирует шестизначный код, если он не передан', () => {
    const challenge = createChallenge({ phone: '996700123456', claimedRole: 'viewer', now: NOW });
    expect(challenge.code).toMatch(/^\d{6}$/);
  });
});

describe('verifyChallenge', () => {
  it('принимает верный код', () => {
    const result = verifyChallenge(challengeAt(), '123456', NOW + 1000);
    expect(result.ok).toBe(true);
  });

  it('игнорирует пробелы вокруг кода', () => {
    const result = verifyChallenge(challengeAt(), ' 123456 ', NOW + 1000);
    expect(result.ok).toBe(true);
  });

  it('уменьшает счётчик попыток при неверном коде', () => {
    const result = verifyChallenge(challengeAt(), '000000', NOW + 1000);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe('invalid');
    expect(result.challenge.attemptsLeft).toBe(OTP_MAX_ATTEMPTS - 1);
  });

  it('блокирует после исчерпания попыток', () => {
    let challenge = challengeAt();

    for (let attempt = 0; attempt < OTP_MAX_ATTEMPTS; attempt += 1) {
      const result = verifyChallenge(challenge, '000000', NOW + 1000);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      challenge = result.challenge;
    }

    expect(challenge.attemptsLeft).toBe(0);

    const blocked = verifyChallenge(challenge, '123456', NOW + 1000);
    expect(blocked.ok).toBe(false);
    if (blocked.ok) return;
    expect(blocked.reason).toBe('blocked');
  });

  it('отклоняет верный код после истечения срока', () => {
    const result = verifyChallenge(challengeAt(), '123456', NOW + OTP_TTL_MS);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe('expired');
    expect(result.challenge.attemptsLeft).toBe(0);
  });
});

describe('повторная отправка', () => {
  it('запрещена сразу после отправки', () => {
    const challenge = challengeAt();

    expect(canResend(challenge, NOW)).toBe(false);
    expect(resendCooldownLeftMs(challenge, NOW)).toBe(OTP_RESEND_COOLDOWN_MS);
  });

  it('разрешена после истечения кулдауна', () => {
    const challenge = challengeAt();
    expect(canResend(challenge, NOW + OTP_RESEND_COOLDOWN_MS)).toBe(true);
  });

  it('markResent обновляет код, срок и попытки', () => {
    const challenge = challengeAt();
    const spent = verifyChallenge(challenge, '000000', NOW + 1000);
    if (spent.ok) throw new Error('ожидалась неудачная проверка');

    const resent = markResent(spent.challenge, NOW + OTP_RESEND_COOLDOWN_MS, '654321');

    expect(resent.code).toBe('654321');
    expect(resent.attemptsLeft).toBe(OTP_MAX_ATTEMPTS);
    expect(resent.expiresAt).toBe(NOW + OTP_RESEND_COOLDOWN_MS + OTP_TTL_MS);
  });
});

describe('buildOtpMessage', () => {
  it('подставляет код в текст сообщения', () => {
    expect(buildOtpMessage('123456')).toContain('123456');
  });
});
