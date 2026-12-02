// Gestion du thème clair/sombre.
// Priorité : choix enregistré par l'utilisateur, sinon préférence du système (prefers-color-scheme).
// Le même algorithme est exécuté dans public/index.html avant le rendu pour éviter un flash de thème clair.
export const THEME_STORAGE_KEY = 'theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// Le stockage peut être indisponible (navigation privée, cookies bloqués) : on ne plante jamais.
export const getStoredTheme = () => {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
};

export const storeTheme = (theme) => {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Le choix ne sera simplement pas mémorisé.
  }
};

export const getSystemTheme = () => (window.matchMedia?.(DARK_QUERY).matches ? 'dark' : 'light');

export const getInitialTheme = () => getStoredTheme() ?? getSystemTheme();

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
};

// Appelle `callback` quand la préférence du système change. Renvoie la fonction de désabonnement.
export const onSystemThemeChange = (callback) => {
  const query = window.matchMedia?.(DARK_QUERY);
  if (!query) return () => {};
  const listener = (event) => callback(event.matches ? 'dark' : 'light');
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};
