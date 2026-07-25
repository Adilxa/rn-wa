import {
  hasAllPermissions,
  hasAnyPermission,
  hasPermission,
  ROLE_PERMISSIONS,
} from './permissions';
import { isAtLeast, ROLES } from './roles';

describe('матрица прав', () => {
  it('viewer видит только список рассылок', () => {
    expect(ROLE_PERMISSIONS.viewer).toEqual(['campaign.read']);
  });

  it('права наследуются вверх по иерархии ролей', () => {
    for (const permission of ROLE_PERMISSIONS.viewer) {
      expect(ROLE_PERMISSIONS.manager).toContain(permission);
    }
    for (const permission of ROLE_PERMISSIONS.manager) {
      expect(ROLE_PERMISSIONS.admin).toContain(permission);
    }
  });

  it('управление аккаунтами доступно только администратору', () => {
    expect(hasPermission('admin', 'account.manage')).toBe(true);
    expect(hasPermission('manager', 'account.manage')).toBe(false);
    expect(hasPermission('viewer', 'account.manage')).toBe(false);
  });

  it('отправка сообщений закрыта для наблюдателя', () => {
    expect(hasPermission('manager', 'campaign.send')).toBe(true);
    expect(hasPermission('viewer', 'campaign.send')).toBe(false);
  });

  it('без роли прав нет', () => {
    for (const permission of ROLE_PERMISSIONS.admin) {
      expect(hasPermission(null, permission)).toBe(false);
      expect(hasPermission(undefined, permission)).toBe(false);
    }
  });
});

describe('hasAnyPermission / hasAllPermissions', () => {
  it('any — достаточно одного совпадения', () => {
    expect(hasAnyPermission('viewer', ['campaign.read', 'account.manage'])).toBe(true);
    expect(hasAnyPermission('viewer', ['campaign.send', 'account.manage'])).toBe(false);
  });

  it('all — нужны все права', () => {
    expect(hasAllPermissions('manager', ['campaign.read', 'campaign.send'])).toBe(true);
    expect(hasAllPermissions('manager', ['campaign.send', 'account.manage'])).toBe(false);
  });

  it('пустой список прав всегда разрешён для all', () => {
    expect(hasAllPermissions('viewer', [])).toBe(true);
  });
});

describe('isAtLeast', () => {
  it('сравнивает роли по рангу', () => {
    expect(isAtLeast('admin', 'manager')).toBe(true);
    expect(isAtLeast('manager', 'manager')).toBe(true);
    expect(isAtLeast('viewer', 'manager')).toBe(false);
  });

  it('null никогда не проходит проверку', () => {
    for (const role of ROLES) {
      expect(isAtLeast(null, role)).toBe(false);
    }
  });
});
