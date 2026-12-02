"use client";

import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "utoss-theme";
const THEME_EVENT = "utoss-theme-change";

function getPreferenceSnapshot(): ThemePreference {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function getPreferenceServerSnapshot(): ThemePreference {
  return "system";
}

function subscribePreference(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function getSystemThemeSnapshot(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getSystemThemeServerSnapshot(): ResolvedTheme {
  return "dark";
}

function subscribeSystemTheme(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
  const handleChange = () => {
    if (getPreferenceSnapshot() === "system") {
      document.documentElement.setAttribute(
        "data-theme",
        mediaQuery.matches ? "light" : "dark",
      );
    }
    onStoreChange();
  };
  mediaQuery.addEventListener("change", handleChange);
  return () => mediaQuery.removeEventListener("change", handleChange);
}

export function setThemePreference(preference: ThemePreference) {
  if (typeof window === "undefined") return;

  try {
    if (preference === "system") {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, preference);
    }
  } catch {
    // Ignore storage access errors
  }

  const root = document.documentElement;
  const resolvedTheme =
    preference === "system" ? getSystemThemeSnapshot() : preference;
  root.setAttribute("data-theme", resolvedTheme);

  window.dispatchEvent(new Event(THEME_EVENT));
}

export function useTheme() {
  const preference = useSyncExternalStore(
    subscribePreference,
    getPreferenceSnapshot,
    getPreferenceServerSnapshot,
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemThemeSnapshot,
    getSystemThemeServerSnapshot,
  );

  const resolvedTheme: ResolvedTheme =
    preference === "system" ? systemTheme : preference;

  return {
    preference,
    resolvedTheme,
    setPreference: setThemePreference,
    toggleTheme: () =>
      setThemePreference(resolvedTheme === "dark" ? "light" : "dark"),
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const { preference, setPreference } = useTheme();
  const nextPreference: Record<ThemePreference, ThemePreference> = {
    system: "light",
    light: "dark",
    dark: "system",
  };
  const next = nextPreference[preference];
  const label = `Theme: ${preference}. Switch to ${next}.`;

  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--utoss-border)] text-[var(--utoss-text)] transition-colors hover:border-[var(--utoss-border-strong)] hover:bg-[var(--utoss-surface-2)]",
        className,
      )}
    >
      {preference === "system" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8" />
          <path d="M12 17v4" />
        </svg>
      ) : preference === "light" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  );
}

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function ThemeSwitcher({ className }: { className?: string }) {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--utoss-border)] bg-[var(--utoss-surface)] p-1",
        className,
      )}
    >
      {themeOptions.map((option) => {
        const active = preference === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setPreference(option.value)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-[var(--utoss-text)] text-[var(--utoss-bg)]"
                : "text-[var(--utoss-muted)] hover:text-[var(--utoss-text)]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
