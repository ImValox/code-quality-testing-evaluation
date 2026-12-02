import { useCallback, useEffect, useState } from 'react';

import { applyTheme, getInitialTheme, getStoredTheme, onSystemThemeChange, storeTheme } from './theme';

// Thème courant et bascule. Le choix explicite est mémorisé ; tant qu'il n'y en a pas,
// le thème suit la préférence du système, y compris quand elle change.
const useTheme = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(
    () =>
      onSystemThemeChange((systemTheme) => {
        if (!getStoredTheme()) setTheme(systemTheme);
      }),
    []
  );

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      storeTheme(next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
};

export default useTheme;
