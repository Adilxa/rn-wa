import { createId } from '@/shared/lib';

import { type Session, type User } from './types';

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function createSession(user: User, now: number = Date.now()): Session {
  return {
    user,
    token: createId('tok'),
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
  };
}

export function isSessionExpired(session: Session | null, now: number = Date.now()): boolean {
  if (!session) return true;
  const expiresAt = new Date(session.expiresAt).getTime();
  if (Number.isNaN(expiresAt)) return true;
  return expiresAt <= now;
}

export function refreshSession(session: Session, now: number = Date.now()): Session {
  return { ...session, expiresAt: new Date(now + SESSION_TTL_MS).toISOString() };
}

export function sessionTimeLeftMs(session: Session | null, now: number = Date.now()): number {
  if (!session) return 0;
  const expiresAt = new Date(session.expiresAt).getTime();
  if (Number.isNaN(expiresAt)) return 0;
  return Math.max(0, expiresAt - now);
}
