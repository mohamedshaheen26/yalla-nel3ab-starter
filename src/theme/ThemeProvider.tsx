import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { readString, writeString } from "@/lib/storage";
import { palettes, type ColorScheme, type Palette } from "@/theme";

const THEME_STORAGE_KEY = "theme";

type ThemeContextValue = {
  scheme: ColorScheme;
  colors: Palette;
  isDark: boolean;
  toggleScheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredScheme(): ColorScheme {
  const stored = readString(THEME_STORAGE_KEY);

  return stored === "light" || stored === "dark" ? stored : "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Dark is the app's default; a saved choice wins on the next visit.
  const [scheme, setScheme] = useState<ColorScheme>(readStoredScheme);

  useEffect(() => {
    writeString(THEME_STORAGE_KEY, scheme);

    if (typeof document === "undefined") return;

    // The page behind the app has to change too, otherwise the browser shows a
    // white band under a dark screen on a short page.
    document.documentElement.style.backgroundColor = palettes[scheme].background;
    document.body.style.backgroundColor = palettes[scheme].background;
  }, [scheme]);

  const toggleScheme = useCallback(() => {
    setScheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({
      scheme,
      colors: palettes[scheme],
      isDark: scheme === "dark",
      toggleScheme,
    }),
    [scheme, toggleScheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);

  if (!value) throw new Error("useTheme must be used inside ThemeProvider");

  return value;
}
