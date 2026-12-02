/**
 * Light/dark theme. Follows the system setting until the user picks a theme,
 * then remembers the choice in localStorage. Picking the theme the system
 * already uses clears the saved choice, so the site follows the system again.
 *
 * index.html applies the saved theme before the app loads, to avoid a flash
 * of the wrong theme; keep its storage key in sync with THEME_STORAGE_KEY.
 */

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'guess-the-key-theme';

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function systemTheme(): Theme {
  return systemDark.matches ? 'dark' : 'light';
}

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null; // Storage can be unavailable, e.g. in some private browsing modes.
  }
}

function saveTheme(value: Theme | null): void {
  try {
    if (value) localStorage.setItem(THEME_STORAGE_KEY, value);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Not remembering the choice is fine.
  }
}

export const theme = $state({ current: savedTheme() ?? systemTheme() });

function apply(value: Theme): void {
  theme.current = value;
  document.documentElement.dataset.theme = value;
}

export function toggleTheme(): void {
  const next: Theme = theme.current === 'dark' ? 'light' : 'dark';
  saveTheme(next === systemTheme() ? null : next);
  apply(next);
}

systemDark.addEventListener('change', () => {
  if (!savedTheme()) apply(systemTheme());
});

apply(theme.current);
