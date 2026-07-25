import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createSession, isSessionExpired, refreshSession } from './session';
import { sessionStorage } from './session-storage';
import { type Session, type SessionStatus, type User } from './types';

export const SESSION_STORAGE_KEY = 'pulse.session.v1';

type SessionState = {
  session: Session | null;
  hydrated: boolean;
};

type SessionActions = {
  signIn: (user: User) => Session;
  signOut: () => void;
  extend: () => void;
  markHydrated: () => void;
};

export type SessionStore = SessionState & SessionActions;

const initialState: SessionState = {
  session: null,
  hydrated: false,
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      signIn: (user) => {
        const session = createSession(user);
        set({ session });
        return session;
      },

      signOut: () => {
        set({ session: null });
      },

      extend: () => {
        const { session } = get();
        if (!session || isSessionExpired(session)) return;
        set({ session: refreshSession(session) });
      },

      markHydrated: () => set({ hydrated: true }),
    }),
    {
      name: SESSION_STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ session }) => ({ session }),
      onRehydrateStorage: () => (state) => {
        if (state && isSessionExpired(state.session)) {
          state.session = null;
        }
        useSessionStore.setState({ hydrated: true });
      },
    },
  ),
);

export function resolveSessionStatus(state: SessionState): SessionStatus {
  if (!state.hydrated) return 'hydrating';
  return state.session && !isSessionExpired(state.session) ? 'authenticated' : 'unauthenticated';
}

export const sessionActions = {
  signIn: (user: User) => useSessionStore.getState().signIn(user),
  signOut: () => useSessionStore.getState().signOut(),
  extend: () => useSessionStore.getState().extend(),
  reset: () => useSessionStore.setState({ ...initialState, hydrated: true }),
};
