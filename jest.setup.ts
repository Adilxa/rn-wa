process.env.EXPO_PUBLIC_WHATSAPP_API_URL = 'https://whatsapp.test';
process.env.EXPO_PUBLIC_WHATSAPP_ACCOUNT_ID = 'test-account-id';
process.env.EXPO_PUBLIC_API_TIMEOUT_MS = '1000';

require('react-native-gesture-handler/jestSetup');

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
    getItemAsync: jest.fn((key: string) => Promise.resolve(store.get(key) ?? null)),
    setItemAsync: jest.fn((key: string, value: string) => {
      store.set(key, value);
      return Promise.resolve();
    }),
    deleteItemAsync: jest.fn((key: string) => {
      store.delete(key);
      return Promise.resolve();
    }),
  };
});

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })),
}));

jest.mock('@legendapp/motion', () => {
  const { View, Text } = require('react-native');
  return {
    AnimatePresence: ({ children }: { children: unknown }) => children,
    Motion: { View, Text, ScrollView: View, Pressable: View },
    createMotionAnimatedComponent: (component: unknown) => component,
  };
});

jest.spyOn(console, 'warn').mockImplementation(() => undefined);
