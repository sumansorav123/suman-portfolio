"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

type Theme = "system" | "dark" | "light";
const themes: Theme[] = ["system", "dark", "light"];

function getThemeSnapshot(): Theme {
  const saved = localStorage.getItem("portfolio-theme") as Theme | null;
  return saved && themes.includes(saved) ? saved : "system";
}

function subscribeToTheme(listener: () => void) {
  window.addEventListener("portfolio:theme", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("portfolio:theme", listener);
    window.removeEventListener("storage", listener);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribeToTheme, getThemeSnapshot, () => "system");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const next = themes[(themes.indexOf(theme) + 1) % themes.length];
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <button
      className="icon-button"
      type="button"
      aria-label={`Current theme: ${theme}. Switch to ${next} theme`}
      title={`Theme: ${theme}`}
      onClick={() => {
        localStorage.setItem("portfolio-theme", next);
        window.dispatchEvent(new Event("portfolio:theme"));
      }}
    >
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}
