import { colors, colorVariables, themes } from './tokens';

// Luminance relative et ratio de contraste selon la définition WCAG 2.x.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const channel = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a, b) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

// Couples texte/fond réellement utilisés par les composants.
const textPairs = [
  ['ink', 'paper'],
  ['ink', 'surface'],
  ['ink', 'brand-soft'],
  ['ink-muted', 'paper'],
  ['ink-muted', 'surface'],
  ['ink-muted', 'danger-soft'],
  ['on-brand', 'brand'],
  ['on-brand', 'brand-hover'],
  ['on-danger', 'danger'],
  ['on-danger', 'danger-hover'],
  ['on-nav', 'nav'],
  ['brand', 'paper'],
  ['brand', 'surface'],
  ['brand-hover', 'brand-soft'],
  ['warning', 'warning-soft'],
  ['danger', 'danger-soft'],
  ['danger', 'surface'],
  ['danger', 'paper']
];

describe('design tokens', () => {
  it('defines the same colors in both themes', () => {
    expect(Object.keys(themes.dark).sort()).toEqual(Object.keys(themes.light).sort());
  });

  it('exposes every color to Tailwind through a CSS variable', () => {
    expect(colors.brand).toBe('rgb(var(--color-brand) / <alpha-value>)');
    expect(Object.keys(colors)).toEqual(Object.keys(themes.light));
  });

  it('converts a palette into CSS variables', () => {
    expect(colorVariables({ brand: '#1f6f4a', surface: '#ffffff' })).toEqual({
      '--color-brand': '31 111 74',
      '--color-surface': '255 255 255'
    });
  });

  describe.each(['light', 'dark'])('%s theme', (name) => {
    const palette = themes[name];

    it.each(textPairs)('keeps %s on %s readable (WCAG AA, 4.5:1)', (text, background) => {
      expect(contrast(palette[text], palette[background])).toBeGreaterThanOrEqual(4.5);
    });

    it('keeps field borders visible (WCAG 1.4.11, 3:1)', () => {
      expect(contrast(palette['line-field'], palette.surface)).toBeGreaterThanOrEqual(3);
    });
  });
});
