"use client";

/*
 * WildView - Theme Toggle
 * Member 2 - Group 8
 *
 * This component switches between light and dark mode.
 * The selected theme is saved in localStorage.
 */

import { useSyncExternalStore } from "react";

// Read the current theme from the HTML element.
function getTheme() {
  return document.documentElement.classList.contains("dark");
}

// Used during server rendering.
function getServerTheme() {
  return false;
}

// Listen for theme changes.
function subscribe(callback: () => void) {
  window.addEventListener("wildview-theme-change", callback);

  return () => {
    window.removeEventListener("wildview-theme-change", callback);
  };
}

export default function ThemeToggle() {
  const darkMode = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  // Switch the theme and save the preference.
  function toggleTheme() {
    const newMode = !darkMode;

    document.documentElement.classList.toggle("dark", newMode);

    localStorage.setItem("wildview-theme", newMode ? "dark" : "light");

    window.dispatchEvent(new Event("wildview-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-lg border border-border bg-surface px-4 py-2 text-foreground hover:opacity-80"
    >
      {darkMode ? "Light Mode" : "Dark Mode"}
    </button>
  );
}
