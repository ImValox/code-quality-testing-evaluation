import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

import { server } from './test/mocks/server';

// Laisse aux findBy/waitFor le temps d'aboutir sur une machine de CI lente (1 s par défaut).
configure({ asyncUtilTimeout: 3000 });

// Toute requête non mockée fait échouer le test : aucun appel réseau réel n'est possible.
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

afterEach(() => {
  server.resetHandlers();
  localStorage.clear();
});

afterAll(() => server.close());
