import {
  createSession,
  isSessionExpired,
  refreshSession,
  SESSION_TTL_MS,
  sessionTimeLeftMs,
} from './session';
import { type Session, type User } from './types';

const NOW = Date.UTC(2026, 6, 25, 12, 0, 0);

const user: User = {
  id: 'usr_1',
  name: 'Тестовый пользователь',
  phone: '996700123456',
  role: 'manager',
};

describe('createSession', () => {
  it('выдаёт токен и срок жизни в 24 часа', () => {
    const session = createSession(user, NOW);

    expect(session.user).toEqual(user);
    expect(session.token).toMatch(/^tok_/);
    expect(Date.parse(session.issuedAt)).toBe(NOW);
    expect(Date.parse(session.expiresAt)).toBe(NOW + SESSION_TTL_MS);
  });
});

describe('isSessionExpired', () => {
  it('живая сессия не считается истёкшей', () => {
    const session = createSession(user, NOW);
    expect(isSessionExpired(session, NOW + 1000)).toBe(false);
  });

  it('сессия истекает ровно в expiresAt', () => {
    const session = createSession(user, NOW);
    expect(isSessionExpired(session, NOW + SESSION_TTL_MS)).toBe(true);
  });

  it('null считается истёкшей', () => {
    expect(isSessionExpired(null, NOW)).toBe(true);
  });

  it('битая дата считается истёкшей', () => {
    const broken = { ...createSession(user, NOW), expiresAt: 'не дата' } as Session;
    expect(isSessionExpired(broken, NOW)).toBe(true);
  });
});

describe('refreshSession', () => {
  it('сдвигает срок жизни, сохраняя токен', () => {
    const session = createSession(user, NOW);
    const later = NOW + 60_000;
    const refreshed = refreshSession(session, later);

    expect(refreshed.token).toBe(session.token);
    expect(Date.parse(refreshed.expiresAt)).toBe(later + SESSION_TTL_MS);
  });
});

describe('sessionTimeLeftMs', () => {
  it('считает остаток времени', () => {
    const session = createSession(user, NOW);
    expect(sessionTimeLeftMs(session, NOW + SESSION_TTL_MS / 2)).toBe(SESSION_TTL_MS / 2);
  });

  it('не уходит в минус', () => {
    const session = createSession(user, NOW);
    expect(sessionTimeLeftMs(session, NOW + SESSION_TTL_MS * 2)).toBe(0);
  });
});
