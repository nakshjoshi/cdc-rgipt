"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { darkPreference, themeKey } from "../app/theme";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const temporaryChoice = useRef<string | null>(null);

  function apply(theme: "light" | "dark") {
    document.documentElement.dataset.theme = theme;
    setDark(theme === "dark");
  }

  useEffect(() => {
    const system = window.matchMedia(darkPreference);

    function sync() {
      let saved = temporaryChoice.current;
      try {
        saved ??= localStorage.getItem(themeKey);
      } catch {
        // Without browser storage, follow the device until the visitor chooses.
      }
      apply(saved === "light" || saved === "dark" ? saved : system.matches ? "dark" : "light");
    }

    function onStorage(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) sync();
    }

    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try {
      localStorage.setItem(themeKey, next);
      temporaryChoice.current = null;
    } catch {
      temporaryChoice.current = next;
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      <Moon size={19} />
      <Sun size={20} />
      <span>Dark mode</span>
    </button>
  );
}
