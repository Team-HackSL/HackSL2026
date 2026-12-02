"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "hackerMode";
const CHANGE_EVENT = "hacksl-hacker-mode-change";
let currentHackerMode: boolean | undefined;

function getHackerModeSnapshot(): boolean {
  if (currentHackerMode !== undefined) return currentHackerMode;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function getServerHackerModeSnapshot(): boolean {
  return true;
}

function subscribeToHackerMode(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      currentHackerMode = undefined;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function toggleHackerMode(): void {
  const next = !getHackerModeSnapshot();
  currentHackerMode = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Keep the current-page toggle working when browser storage is unavailable.
  }
  document.documentElement.setAttribute("data-hacker", next ? "on" : "off");
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const HackerModeContext = createContext<{
  hacker: boolean;
  toggle: () => void;
}>({ hacker: true, toggle: () => {} });

export function useHackerMode() {
  return useContext(HackerModeContext);
}

/**
 * Site-wide "Hacker Mode". Independent of the light/dark theme:
 * when on, sets data-hacker="on" on <html>, which globals.css uses to
 * recolor the entire site into the dark-web / terminal aesthetic.
 * When off, the regular light/dark theme is in effect.
 */
export function HackerModeProvider({ children }: { children: React.ReactNode }) {
  const hacker = useSyncExternalStore(
    subscribeToHackerMode,
    getHackerModeSnapshot,
    getServerHackerModeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-hacker", hacker ? "on" : "off");
  }, [hacker]);

  const value = useMemo(() => ({ hacker, toggle: toggleHackerMode }), [hacker]);

  return (
    <HackerModeContext.Provider value={value}>
      {children}
    </HackerModeContext.Provider>
  );
}
