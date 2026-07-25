import { Redirect } from 'expo-router';

import { sessionActions, useSessionStore } from '@/entities/session';

export default function PreviewDevRoute() {
  const session = useSessionStore((state) => state.session);

  if (!session) {
    sessionActions.signIn({
      id: 'preview',
      name: 'Айгуль Токтосунова',
      phone: '996700123456',
      role: 'admin',
    });
    return null;
  }

  return <Redirect href="/(protected)/(tabs)" />;
}
