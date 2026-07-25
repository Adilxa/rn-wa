import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { type StateStorage } from 'zustand/middleware';

const isSecureStoreAvailable = Platform.OS === 'ios' || Platform.OS === 'android';

export const sessionStorage: StateStorage = {
  async getItem(name) {
    if (!isSecureStoreAvailable) {
      return AsyncStorage.getItem(name);
    }
    try {
      return await SecureStore.getItemAsync(name);
    } catch {
      return null;
    }
  },
  async setItem(name, value) {
    if (!isSecureStoreAvailable) {
      await AsyncStorage.setItem(name, value);
      return;
    }
    try {
      await SecureStore.setItemAsync(name, value, {
        keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
      });
    } catch {
      // Keychain may be unavailable (locked device / simulator quirks):
      // the session simply will not survive an app restart.
    }
  },
  async removeItem(name) {
    if (!isSecureStoreAvailable) {
      await AsyncStorage.removeItem(name);
      return;
    }
    try {
      await SecureStore.deleteItemAsync(name);
    } catch {
      // no-op
    }
  },
};
