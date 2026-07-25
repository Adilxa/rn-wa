import { Stack } from 'expo-router';

import { AppProviders } from '@/app';

import '../global.css';

export default function RootLayout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(protected)" />
      </Stack>
    </AppProviders>
  );
}
