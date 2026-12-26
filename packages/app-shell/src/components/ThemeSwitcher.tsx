"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Laptop, Moon, Sun } from "lucide-react";

const ICON_SIZE = 16;

/**
 * Renders a theme selector dropdown (light/dark/system) with icon.
 * @returns {import("react").JSX.Element | null} Theme selector element or null during SSR mount
 */
export function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="relative inline-block">
      <select
        value={theme}
        onChange={(e) => setTheme(e.target.value)}
        className="min-h-11 rounded-md border border-current bg-background pl-9 pr-3 py-2 text-foreground cursor-pointer focus-visible:outline-2"
        aria-label="Select theme"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="system">System</option>
      </select>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
        {theme === "light" ? (
          <Sun size={ICON_SIZE} className="text-muted-foreground" />
        ) : theme === "dark" ? (
          <Moon size={ICON_SIZE} className="text-muted-foreground" />
        ) : (
          <Laptop size={ICON_SIZE} className="text-muted-foreground" />
        )}
      </span>
    </div>
  );
}
