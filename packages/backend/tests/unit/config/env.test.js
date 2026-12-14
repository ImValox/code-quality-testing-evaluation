const { loadEnv } = require('../../../src/config/env');

describe('loadEnv', () => {
  it('applies the default values', () => {
    const env = loadEnv({ JWT_SECRET: 'a-very-long-secret-value' });

    expect(env).toEqual(
      expect.objectContaining({ CORS_ORIGIN: '*', JWT_EXPIRES_IN: 86_400, NODE_ENV: 'development', PORT: 3001 })
    );
  });

  it('converts numeric values', () => {
    expect(loadEnv({ JWT_SECRET: 'a-very-long-secret-value', PORT: '4000' }).PORT).toBe(4000);
  });

  it('throws when JWT_SECRET is missing', () => {
    expect(() => loadEnv({})).toThrow(/JWT_SECRET/);
  });

  it('throws when NODE_ENV is invalid', () => {
    expect(() => loadEnv({ JWT_SECRET: 'a-very-long-secret-value', NODE_ENV: 'staging' })).toThrow(/NODE_ENV/);
  });
});
