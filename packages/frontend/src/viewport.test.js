import fs from 'node:fs';
import path from 'node:path';

// Sans `width=device-width, initial-scale=1`, les mobiles affichent la page dézoomée
// et les classes responsive (`sm:`) ne s'appliquent pas comme prévu.
describe('public/index.html', () => {
  it('declares a responsive viewport', () => {
    // eslint-disable-next-line no-undef -- __dirname est fourni par Jest (CommonJS)
    const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
    const document = new DOMParser().parseFromString(html, 'text/html');

    const viewport = document.querySelector('meta[name="viewport"]').getAttribute('content');

    expect(viewport.split(',').map((part) => part.trim())).toEqual(
      expect.arrayContaining(['width=device-width', 'initial-scale=1'])
    );
    expect(viewport).not.toMatch(/user-scalable=no|maximum-scale=1\b/);
  });
});
