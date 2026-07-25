import { normalizePhone } from '@/shared/lib';

import { type Role } from './roles';

type DirectoryEntry = {
  name: string;
  role: Role;
};

/**
 * Демо-справочник: известные номера получают закреплённую роль независимо от
 * выбранной на экране входа. Всё остальное — заявленная роль из формы.
 * В продакшене роль приходит с бэкенда вместе с сессией.
 */
const DIRECTORY: Record<string, DirectoryEntry> = {
  '996700123456': { name: 'Айгуль Токтосунова', role: 'admin' },
  '996772334455': { name: 'Марат Касымов', role: 'manager' },
  '996555001122': { name: 'Гость', role: 'viewer' },
};

export function lookupDirectory(phone: string): DirectoryEntry | null {
  return DIRECTORY[normalizePhone(phone)] ?? null;
}

export const DEMO_ACCOUNTS = Object.entries(DIRECTORY).map(([phone, entry]) => ({
  phone,
  ...entry,
}));

export function displayNameFromPhone(phone: string): string {
  const digits = normalizePhone(phone);
  return `Пользователь ${digits.slice(-4)}`;
}
