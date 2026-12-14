const pino = require('pino');

const { env } = require('./env');

// JSON sur la sortie standard ; les données sensibles sont masquées.
const options = {
  enabled: env.NODE_ENV !== 'test',
  level: env.LOG_LEVEL,
  redact: {
    censor: '[REDACTED]',
    paths: ['req.headers.authorization', 'req.headers.cookie', 'req.body.password', '*.password', '*.token']
  }
};

const logger = pino(options);

module.exports = logger;
module.exports.options = options;
