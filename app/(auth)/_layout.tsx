import { Stack } from 'expo-router';

import { RequireGuest } from '@/features/access-control';

export default function AuthLayout() {
  return (
    <RequireGuest>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </RequireGuest>
  );
}
