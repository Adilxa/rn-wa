import * as SecureStore from 'expo-secure-store';

import { createSession, SESSION_TTL_MS } from './session';
import {
  resolveSessionStatus,
  sessionActions,
  SESSION_STORAGE_KEY,
  useSessionStore,
} from './session-store';
import { type User } from './types';

const user: User = {
  id: 'usr_1',
  name: 'Айгуль Токтосунова',
  phone: '996700123456',
  role: 'admin',
};

beforeEach(() => {
  sessionActions.reset();
});

describe('sessionStore', () => {
  it('после входа сессия активна', () => {
    const session = sessionActions.signIn(user);

    expect(session.user).toEqual(user);
    expect(useSessionStore.getState().session).not.toBeNull();
    expect(resolveSessionStatus(useSessionStore.getState())).toBe('authenticated');
  });

  it('после выхода сессия очищается', () => {
    sessionActions.signIn(user);
    sessionActions.signOut();

    expect(useSessionStore.getState().session).toBeNull();
    expect(resolveSessionStatus(useSessionStore.getState())).toBe('unauthenticated');
  });

  it('до гидратации статус — hydrating', () => {
    useSessionStore.setState({ hydrated: false, session: null });
    expect(resolveSessionStatus(useSessionStore.getState())).toBe('hydrating');
  });

  it('истёкшая сессия не считается авторизованной', () => {
    const expired = createSession(user, Date.now() - SESSION_TTL_MS * 2);
    useSessionStore.setState({ session: expired, hydrated: true });

    expect(resolveSessionStatus(useSessionStore.getState())).toBe('unauthenticated');
  });

  it('extend продлевает живую сессию', () => {
    const session = sessionActions.signIn(user);
    const before = Date.parse(session.expiresAt);

    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000);
    sessionActions.extend();
    jest.restoreAllMocks();

    const after = Date.parse(useSessionStore.getState().session?.expiresAt ?? '');
    expect(after).toBeGreaterThan(before);
  });

  it('extend не воскрешает истёкшую сессию', () => {
    const expired = createSession(user, Date.now() - SESSION_TTL_MS * 2);
    useSessionStore.setState({ session: expired, hydrated: true });

    sessionActions.extend();

    expect(useSessionStore.getState().session?.expiresAt).toBe(expired.expiresAt);
  });

  it('сессия сохраняется в защищённое хранилище', async () => {
    sessionActions.signIn(user);
    await Promise.resolve();

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      SESSION_STORAGE_KEY,
      expect.stringContaining('996700123456'),
      expect.anything(),
    );
  });

  it('при восстановлении истёкшая сессия отбрасывается', async () => {
    const expired = createSession(user, Date.now() - SESSION_TTL_MS * 2);
    await SecureStore.setItemAsync(
      SESSION_STORAGE_KEY,
      JSON.stringify({ state: { session: expired }, version: 0 }),
    );

    await useSessionStore.persist.rehydrate();

    expect(useSessionStore.getState().session).toBeNull();
    expect(useSessionStore.getState().hydrated).toBe(true);
  });
});
