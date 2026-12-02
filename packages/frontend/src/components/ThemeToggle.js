import useTheme from '../theme/useTheme';
import { buttonClasses } from './ui/Button';

const MoonIcon = () => (
  <svg aria-hidden="true" className="size-4" fill="currentColor" viewBox="0 0 20 20">
    <path d="M17.3 13.4A7.5 7.5 0 0 1 6.6 2.7a7.5 7.5 0 1 0 10.7 10.7Z" />
  </svg>
);

const SunIcon = () => (
  <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="3.5" />
    <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" />
  </svg>
);

// Bouton à bascule : son nom reste « Dark mode », son état est exposé par aria-pressed.
const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button aria-pressed={isDark} className={buttonClasses('secondary')} onClick={toggleTheme} type="button">
      {isDark ? <SunIcon /> : <MoonIcon />}
      {/* Sur mobile, seule l'icône est visible ; le nom reste lisible par les lecteurs d'écran. */}
      <span className="sr-only sm:not-sr-only">Dark mode</span>
    </button>
  );
};

export default ThemeToggle;
