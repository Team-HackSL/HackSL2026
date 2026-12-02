"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

type Theme = "light" | "dark";
const CHANGE_EVENT = "hacksl-theme-change";
let currentTheme: Theme | undefined;

function readThemePreference(): Theme {
  try {
    const saved = window.localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Fall back to the system theme when browser storage is unavailable.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getThemeSnapshot(): Theme {
  return currentTheme ?? readThemePreference();
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function subscribeToTheme(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (event: StorageEvent) => {
    if (event.key === "theme" || event.key === null) {
      currentTheme = undefined;
      onChange();
    }
  };
  const onSystemThemeChange = () => {
    try {
      if (!window.localStorage.getItem("theme")) {
        currentTheme = undefined;
        onChange();
      }
    } catch {
      currentTheme = undefined;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  media.addEventListener("change", onSystemThemeChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
    media.removeEventListener("change", onSystemThemeChange);
  };
}

function toggleTheme(): void {
  const next = getThemeSnapshot() === "light" ? "dark" : "light";
  currentTheme = next;
  try {
    window.localStorage.setItem("theme", next);
  } catch {
    // Keep the current-page toggle working when browser storage is unavailable.
  }
  document.documentElement.setAttribute("data-theme", next);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const ThemeContext = createContext<{
  theme: Theme;
  toggle: () => void;
}>({ theme: "light", toggle: () => {} });

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const value = useMemo(() => ({ theme, toggle: toggleTheme }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
