import { Stack } from 'expo-router';

import { RequireAuth } from '@/features/access-control';

export default function ProtectedLayout() {
  return (
    <RequireAuth>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
    </RequireAuth>
  );
}
