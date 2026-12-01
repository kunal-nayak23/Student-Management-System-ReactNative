import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { secureStorage } from "../services/secureStorage";

export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryText: string;
  inputBackground: string;
  danger: string;
  dangerBg: string;
  success: string;
  successBg: string;
  gold: string;
  silver: string;
  bronze: string;
  highlight: string;
}

const light: ThemeColors = {
  background: "#F3F5FA",
  card: "#FFFFFF",
  text: "#111827",
  muted: "#6B7280",
  border: "#E2E6EF",
  primary: "#4F46E5",
  primaryText: "#FFFFFF",
  inputBackground: "#FFFFFF",
  danger: "#B91C1C",
  dangerBg: "#FEE2E2",
  success: "#15803D",
  successBg: "#DCFCE7",
  gold: "#D4A017",
  silver: "#8A94A6",
  bronze: "#B4733A",
  highlight: "#EEF2FF",
};

const dark: ThemeColors = {
  background: "#0B1020",
  card: "#151B2E",
  text: "#F3F4F6",
  muted: "#9AA3B5",
  border: "#2A3350",
  primary: "#818CF8",
  primaryText: "#0B1020",
  inputBackground: "#10162A",
  danger: "#FCA5A5",
  dangerBg: "#3B1219",
  success: "#86EFAC",
  successBg: "#0F2D1B",
  gold: "#F5C542",
  silver: "#B6BFCE",
  bronze: "#D99A63",
  highlight: "#1D2547",
};

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/** Global light / dark theme. The choice is persisted (SecureStore) and restored at start. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(system === "dark" ? "dark" : "light");

  useEffect(() => {
    let active = true;
    secureStorage.getTheme().then((saved) => {
      if (active && (saved === "light" || saved === "dark")) setModeState(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    secureStorage.saveTheme(next);
  }, []);

  const toggleTheme = useCallback(() => setMode(mode === "dark" ? "light" : "dark"), [mode, setMode]);

  const value = useMemo<ThemeContextType>(
    () => ({ mode, isDark: mode === "dark", colors: mode === "dark" ? dark : light, toggleTheme, setMode }),
    [mode, toggleTheme, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
