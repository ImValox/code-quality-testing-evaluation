const path = require('node:path');
const { z } = require('zod');

require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const schema = z.object({
  CORS_ORIGIN: z.string().default('*'),
  DB_PATH: z.string().default(path.join(__dirname, '..', 'database.sqlite')),
  JWT_EXPIRES_IN: z.coerce.number().int().positive().default(86_400),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters long'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001)
});

const loadEnv = (source = process.env) => {
  const result = schema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join(', ');
    throw new Error(`Invalid environment variables: ${details}`);
  }

  return result.data;
};

module.exports = { env: loadEnv(), loadEnv };
