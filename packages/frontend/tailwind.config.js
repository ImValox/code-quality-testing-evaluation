/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');

const { borderRadius, colors, colorVariables, fontFamily, themes } = require('./src/design/tokens');

module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  // Le thème sombre s'active avec la classe `dark` sur <html> (voir src/theme/theme.js).
  darkMode: 'class',
  theme: {
    extend: { borderRadius, colors, fontFamily }
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': { ...colorVariables(themes.light), colorScheme: 'light' },
        '.dark': { ...colorVariables(themes.dark), colorScheme: 'dark' }
      });
    })
  ]
};
