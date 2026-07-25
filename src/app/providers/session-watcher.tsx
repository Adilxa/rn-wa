import { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { isSessionExpired, sessionActions, useSessionStore } from '@/entities/session';

const CHECK_INTERVAL_MS = 60_000;

export function SessionWatcher() {
  useEffect(() => {
    const dropExpiredSession = () => {
      const { session } = useSessionStore.getState();
      if (session && isSessionExpired(session)) {
        sessionActions.signOut();
      }
    };

    dropExpiredSession();

    const timer = setInterval(dropExpiredSession, CHECK_INTERVAL_MS);
    const onAppStateChange = (status: AppStateStatus) => {
      if (status === 'active') dropExpiredSession();
    };
    const subscription = AppState.addEventListener('change', onAppStateChange);

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return null;
}
