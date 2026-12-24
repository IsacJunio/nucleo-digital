import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'nucleo-digital-theme';

function resolveInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored =
      typeof window.localStorage?.getItem === 'function'
        ? window.localStorage.getItem(STORAGE_KEY)
        : null;
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Ignora bloqueios de storage em modos privados/restritos
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(resolveInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      if (typeof window.localStorage?.setItem === 'function') {
        window.localStorage.setItem(STORAGE_KEY, theme);
      }
    } catch {
      // Ignora erro de escrita no storage
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}
