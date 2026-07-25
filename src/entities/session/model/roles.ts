export const ROLES = ['viewer', 'manager', 'admin'] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_RANK: Record<Role, number> = {
  viewer: 1,
  manager: 2,
  admin: 3,
};

export const ROLE_LABELS: Record<Role, string> = {
  viewer: 'Наблюдатель',
  manager: 'Менеджер',
  admin: 'Администратор',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  viewer: 'Просмотр рассылок и их статистики',
  manager: 'Запуск рассылок и отправка сообщений',
  admin: 'Полный доступ, включая WhatsApp-аккаунты',
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export function isAtLeast(role: Role | null | undefined, minimum: Role): boolean {
  if (!role) return false;
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}
