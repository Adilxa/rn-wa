import { type Role } from './roles';

export type User = {
  id: string;
  name: string;
  phone: string;
  role: Role;
};

export type Session = {
  user: User;
  token: string;
  issuedAt: string;
  expiresAt: string;
};

export type SessionStatus = 'hydrating' | 'authenticated' | 'unauthenticated';
