import { useEffect, useState } from "react";

export type ThemeName = "light" | "dark";

const STORAGE_KEY = "gonkforge.theme";

function storedTheme(): ThemeName | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function useTheme(): { theme: ThemeName; setTheme: (theme: ThemeName) => void; toggleTheme: () => void } {
  const [theme, setThemeState] = useState<ThemeName>(() => storedTheme() ?? "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0F1115" : "#F7F7F8");
  }, [theme]);

  const setTheme = (next: ThemeName) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The toggle still applies for this visit.
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return { theme, setTheme, toggleTheme };
}
