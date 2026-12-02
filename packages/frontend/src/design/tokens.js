// Source unique des tokens du design system : lue par tailwind.config.js (CommonJS)
// et par la page de démonstration /design-system.
// Tous les couples texte/fond utilisés respectent le contraste WCAG AA (4,5:1).
const colors = {
  // Vert « stock » : actions principales et état disponible.
  brand: { DEFAULT: '#1f6f4a', hover: '#185a3c', soft: '#e3f1ea' },
  // Rouge : actions destructives et erreurs.
  danger: { DEFAULT: '#b3261e', hover: '#8f1e18', soft: '#fbeae8' },
  // Encre : texte et barre de navigation.
  ink: { DEFAULT: '#1d2a3a', muted: '#4a5866' },
  // Traits : séparateurs (line) et contours des champs (field, 3:1 sur blanc).
  line: { DEFAULT: '#d4dbd7', field: '#7d8a83' },
  paper: '#f5f7f6',
  surface: '#ffffff',
  // Ambre : stock faible.
  warning: { DEFAULT: '#8a5a00', soft: '#fdf3dc' }
};

const borderRadius = {
  card: '0.625rem',
  control: '0.375rem'
};

const fontFamily = {
  sans: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif']
};

module.exports = { borderRadius, colors, fontFamily };
