/**
 * theme.js
 * Handles dark/light theme state, persistence (LocalStorage) and toggling.
 * The initial theme is actually applied synchronously via an inline script
 * in <head> (see each HTML page) to avoid a flash of incorrect theme (FOUC).
 * This module keeps state in sync afterwards and wires up the toggle button.
 */

import { readStorage, writeStorage } from "./utils.js";

const STORAGE_KEY = "algosort-theme";

/** Returns 'dark' or 'light', preferring stored value, then OS preference. */
export function getPreferredTheme() {
  const stored = readStorage(STORAGE_KEY, null);
  if (stored === "dark" || stored === "light") return stored;
  const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches;
  return prefersLight ? "light" : "dark";
}

/** Applies the given theme to the document root and persists it. */
export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  writeStorage(STORAGE_KEY, theme);
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
}

/** Toggles between dark and light. */
export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}

/** Wires up a theme toggle button (expects an element with [data-theme-toggle]). */
export function initThemeToggle() {
  applyTheme(getPreferredTheme());

  const toggleBtn = document.querySelector("[data-theme-toggle]");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => toggleTheme());
  }

  // Keep in sync with OS-level changes if the user hasn't made an explicit choice.
  window.matchMedia?.("(prefers-color-scheme: light)").addEventListener("change", (e) => {
    if (readStorage(STORAGE_KEY, null) === null) {
      applyTheme(e.matches ? "light" : "dark");
    }
  });
}
