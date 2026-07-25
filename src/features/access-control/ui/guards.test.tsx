import { screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { sessionActions, useSessionStore, type User } from '@/entities/session';
import { renderWithProviders } from '@/shared/testing';

import { RequireAuth, RequireGuest, RequirePermission, RequireRole } from './guards';

jest.mock('expo-router', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text: RNText } = require('react-native');
  return {
    Redirect: ({ href }: { href: string }) => <RNText testID="redirect">{href}</RNText>,
    useRouter: () => ({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: () => false,
    }),
  };
});

const viewer: User = { id: 'u1', name: 'Гость', phone: '996555001122', role: 'viewer' };
const manager: User = { id: 'u2', name: 'Менеджер', phone: '996772334455', role: 'manager' };
const admin: User = { id: 'u3', name: 'Админ', phone: '996700123456', role: 'admin' };

function Protected() {
  return <Text testID="protected-content">секретные данные</Text>;
}

beforeEach(() => {
  sessionActions.reset();
});

describe('RequireAuth', () => {
  it('показывает заглушку, пока сессия не восстановлена', async () => {
    useSessionStore.setState({ session: null, hydrated: false });

    await renderWithProviders(
      <RequireAuth>
        <Protected />
      </RequireAuth>,
    );

    expect(screen.getByTestId('session-splash')).toBeOnTheScreen();
    expect(screen.queryByTestId('protected-content')).toBeNull();
  });

  it('редиректит неавторизованного на экран входа', async () => {
    await renderWithProviders(
      <RequireAuth>
        <Protected />
      </RequireAuth>,
    );

    expect(screen.getByTestId('redirect')).toHaveTextContent('/sign-in');
    expect(screen.queryByTestId('protected-content')).toBeNull();
  });

  it('пропускает авторизованного', async () => {
    sessionActions.signIn(viewer);

    await renderWithProviders(
      <RequireAuth>
        <Protected />
      </RequireAuth>,
    );

    expect(screen.getByTestId('protected-content')).toBeOnTheScreen();
  });
});

describe('RequireGuest', () => {
  it('уводит авторизованного из гостевой зоны', async () => {
    sessionActions.signIn(viewer);

    await renderWithProviders(
      <RequireGuest>
        <Protected />
      </RequireGuest>,
    );

    expect(screen.getByTestId('redirect')).toHaveTextContent('/(protected)/(tabs)');
  });

  it('пускает гостя', async () => {
    await renderWithProviders(
      <RequireGuest>
        <Protected />
      </RequireGuest>,
    );

    expect(screen.getByTestId('protected-content')).toBeOnTheScreen();
  });
});

describe('RequirePermission', () => {
  it('закрывает раздел без нужного права', async () => {
    sessionActions.signIn(viewer);

    await renderWithProviders(
      <RequirePermission permissions={['analytics.read']}>
        <Protected />
      </RequirePermission>,
    );

    expect(screen.getByTestId('access-denied')).toBeOnTheScreen();
    expect(screen.queryByTestId('protected-content')).toBeNull();
  });

  it('открывает раздел с нужным правом', async () => {
    sessionActions.signIn(manager);

    await renderWithProviders(
      <RequirePermission permissions={['analytics.read']}>
        <Protected />
      </RequirePermission>,
    );

    expect(screen.getByTestId('protected-content')).toBeOnTheScreen();
  });

  it('требует все перечисленные права', async () => {
    sessionActions.signIn(manager);

    await renderWithProviders(
      <RequirePermission permissions={['analytics.read', 'account.manage']}>
        <Protected />
      </RequirePermission>,
    );

    expect(screen.getByTestId('access-denied')).toBeOnTheScreen();
  });
});

describe('RequireRole', () => {
  it('менеджера не пускает в админку', async () => {
    sessionActions.signIn(manager);

    await renderWithProviders(
      <RequireRole minimum="admin">
        <Protected />
      </RequireRole>,
    );

    expect(screen.getByTestId('access-denied')).toBeOnTheScreen();
  });

  it('администратора пускает', async () => {
    sessionActions.signIn(admin);

    await renderWithProviders(
      <RequireRole minimum="admin">
        <Protected />
      </RequireRole>,
    );

    expect(screen.getByTestId('protected-content')).toBeOnTheScreen();
  });

  it('показывает текущую роль в экране отказа', async () => {
    sessionActions.signIn(viewer);

    await renderWithProviders(
      <RequireRole minimum="manager">
        <Protected />
      </RequireRole>,
    );

    expect(screen.getByText('Текущая роль: Наблюдатель')).toBeOnTheScreen();
  });
});
