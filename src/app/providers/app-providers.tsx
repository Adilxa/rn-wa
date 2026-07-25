import { StatusBar } from 'expo-status-bar';
import { type ReactNode } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { GluestackUIProvider } from '@/shared/ui';

import { QueryProvider } from './query-provider';
import { SessionWatcher } from './session-watcher';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider mode="dark">
          <QueryProvider>
            <StatusBar style="light" />
            <SessionWatcher />
            {children}
          </QueryProvider>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
