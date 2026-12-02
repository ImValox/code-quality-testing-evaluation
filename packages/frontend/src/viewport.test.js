import fs from 'node:fs';
import path from 'node:path';

import { mockSystemTheme, resetTheme } from './test/matchMedia';
import { getInitialTheme } from './theme/theme';

// eslint-disable-next-line no-undef -- __dirname est fourni par Jest (CommonJS)
const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const page = new DOMParser().parseFromString(html, 'text/html');

// Sans `width=device-width, initial-scale=1`, les mobiles affichent la page dézoomée
// et les classes responsive (`sm:`) ne s'appliquent pas comme prévu.
describe('public/index.html', () => {
  it('declares a responsive viewport', () => {
    const viewport = page.querySelector('meta[name="viewport"]').getAttribute('content');

    expect(viewport.split(',').map((part) => part.trim())).toEqual(
      expect.arrayContaining(['width=device-width', 'initial-scale=1'])
    );
    expect(viewport).not.toMatch(/user-scalable=no|maximum-scale=1\b/);
  });

  // Le script exécuté avant React doit choisir le même thème que src/theme/theme.js.
  describe('theme script', () => {
    const runScript = () => {
      const script = [...page.querySelectorAll('script')].find((element) => element.textContent.includes('theme'));
      new Function(script.textContent)();
    };

    afterEach(resetTheme);

    it.each([
      ['no choice, light system', null, 'light'],
      ['no choice, dark system', null, 'dark'],
      ['dark choice, light system', 'dark', 'light'],
      ['light choice, dark system', 'light', 'dark'],
      ['invalid choice, dark system', 'purple', 'dark']
    ])('applies the same theme as the app (%s)', (_, stored, system) => {
      if (stored) localStorage.setItem('theme', stored);
      mockSystemTheme(system);

      runScript();

      expect(document.documentElement.classList.contains('dark')).toBe(getInitialTheme() === 'dark');
    });

    it('does not fail without matchMedia or storage', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      expect(runScript).not.toThrow();
      expect(document.documentElement).not.toHaveClass('dark');
      jest.restoreAllMocks();
    });
  });
});
