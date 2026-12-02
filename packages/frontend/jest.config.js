/** @type {import('jest').Config} */
module.exports = {
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/index.{js,tsx}',
    '!src/setupTests.{js,ts}',
    '!src/test/**',
    '!src/**/*.d.ts'
  ],
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 70,
      lines: 80,
      statements: 80
    }
  },
  moduleFileExtensions: ['js', 'jsx', 'ts', 'tsx', 'json', 'node'],
  moduleNameMapper: {
    '\\.(css|less|sass|scss)$': 'identity-obj-proxy',
    '\\.(gif|ico|jpe?g|png|svg|webp)$': '<rootDir>/__mocks__/fileMock.js'
  },
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  // jsdom + API Web natives de Node (fetch, TextEncoder, streams…) nécessaires à MSW
  testEnvironment: 'jest-fixed-jsdom',
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx,ts,tsx}'],
  // En CI (cache Babel vide + instrumentation de couverture), le premier rendu d'un fichier peut dépasser 5 s.
  testTimeout: 15000,
  // Certaines dépendances de MSW ne sont publiées qu'en ESM (.mjs) : elles doivent passer par Babel
  transformIgnorePatterns: ['/node_modules/(?!(until-async/|.+\\.mjs$))'],
  transform: {
    '^.+\\.(m?jsx?|tsx?)$': 'babel-jest'
  }
};
