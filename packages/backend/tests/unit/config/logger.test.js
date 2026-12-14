const { Writable } = require('node:stream');
const pino = require('pino');

const logger = require('../../../src/config/logger');

describe('logger', () => {
  it('is disabled in the test environment', () => {
    expect(logger.isLevelEnabled('info')).toBe(false);
  });

  it('masks sensitive data', () => {
    const lines = [];
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        lines.push(JSON.parse(chunk.toString()));
        callback();
      }
    });
    const testLogger = pino({ ...logger.options, enabled: true }, stream);

    testLogger.info(
      { req: { headers: { authorization: 'Bearer abc' } }, user: { password: 'secret', username: 'ada' } },
      'login'
    );

    expect(lines[0].user).toEqual({ password: '[REDACTED]', username: 'ada' });
    expect(lines[0].req.headers.authorization).toBe('[REDACTED]');
  });
});
