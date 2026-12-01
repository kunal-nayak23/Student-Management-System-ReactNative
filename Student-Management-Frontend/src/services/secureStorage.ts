import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/**
 * Thin wrapper over expo-secure-store (Keychain / Android Keystore).
 * On web, SecureStore is unavailable, so we fall back to localStorage (development only).
 * Only the JWT, the safe user profile and the theme preference are stored - never a password.
 */
const KEYS = {
  token: "auth_token",
  user: "auth_user",
  theme: "theme_preference",
} as const;

async function getItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch {
    /* storage failure must never crash the app */
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  } catch {
    /* ignore */
  }
}

export const secureStorage = {
  getToken: () => getItem(KEYS.token),
  getUserJson: () => getItem(KEYS.user),
  saveSession: async (token: string, userJson: string) => {
    await setItem(KEYS.token, token);
    await setItem(KEYS.user, userJson);
  },
  clearSession: async () => {
    await removeItem(KEYS.token);
    await removeItem(KEYS.user);
  },
  getTheme: () => getItem(KEYS.theme),
  saveTheme: (mode: string) => setItem(KEYS.theme, mode),
};
