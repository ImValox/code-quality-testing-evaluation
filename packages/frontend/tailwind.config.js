/** @type {import('tailwindcss').Config} */
const { borderRadius, colors, fontFamily } = require('./src/design/tokens');

module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/index.html'],
  theme: {
    extend: { borderRadius, colors, fontFamily }
  },
  plugins: []
};
