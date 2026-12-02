// Source unique des tokens du design system : lue par tailwind.config.js (CommonJS)
// et par la page de démonstration /design-system.
// Chaque couleur existe en version claire et sombre. Tous les couples texte/fond utilisés
// respectent le contraste WCAG AA (4,5:1), dans les deux thèmes.
const themes = {
  dark: {
    brand: '#5cc596',
    'brand-hover': '#82d6ae',
    'brand-soft': '#173528',
    danger: '#ff8a80',
    'danger-hover': '#ffaba4',
    'danger-soft': '#3a1a19',
    ink: '#e7edea',
    'ink-muted': '#a7b4ad',
    line: '#2e3b43',
    'line-field': '#71817a',
    nav: '#0b1116',
    'on-brand': '#0b1f15',
    'on-danger': '#2a0b09',
    'on-nav': '#e7edea',
    paper: '#10171d',
    surface: '#18222a',
    warning: '#f0b54a',
    'warning-soft': '#33270f'
  },
  light: {
    // Vert « stock » : actions principales et état disponible.
    brand: '#1f6f4a',
    'brand-hover': '#185a3c',
    'brand-soft': '#e3f1ea',
    // Rouge : actions destructives et erreurs.
    danger: '#b3261e',
    'danger-hover': '#8f1e18',
    'danger-soft': '#fbeae8',
    // Encre : texte principal et secondaire.
    ink: '#1d2a3a',
    'ink-muted': '#4a5866',
    // Traits : séparateurs (line) et contours des champs (line-field, 3:1 sur surface).
    line: '#d4dbd7',
    'line-field': '#7d8a83',
    // Barre de navigation.
    nav: '#1d2a3a',
    // Texte posé sur un fond brand, danger ou nav.
    'on-brand': '#ffffff',
    'on-danger': '#ffffff',
    'on-nav': '#ffffff',
    paper: '#f5f7f6',
    surface: '#ffffff',
    // Ambre : stock faible.
    warning: '#8a5a00',
    'warning-soft': '#fdf3dc'
  }
};

const hexToRgb = (hex) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)).join(' ');

// Variables CSS d'un thème : { '--color-brand': '31 111 74', ... }.
const colorVariables = (palette) =>
  Object.fromEntries(Object.entries(palette).map(([name, hex]) => [`--color-${name}`, hexToRgb(hex)]));

// Couleurs Tailwind : chaque classe (bg-brand, text-ink…) lit la variable du thème actif.
const colors = Object.fromEntries(
  Object.keys(themes.light).map((name) => [name, `rgb(var(--color-${name}) / <alpha-value>)`])
);

const borderRadius = {
  card: '0.625rem',
  control: '0.375rem'
};

const fontFamily = {
  sans: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif']
};

module.exports = { borderRadius, colors, colorVariables, fontFamily, themes };
