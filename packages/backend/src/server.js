const app = require('./app');
const { env } = require('./config/env');
const logger = require('./config/logger');
const db = require('./db/database');

process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'Uncaught Exception');
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  logger.fatal({ err }, 'Unhandled Rejection');
  process.exit(1);
});

const port = env.PORT;

// Start server only after the database is connected
const startServer = async () => {
  try {
    await db.connect();

    const server = app.listen(port, () => {
      logger.info(`Server is running on port ${port}`);
    });

    server.on('error', (err) => {
      logger.error({ err }, 'Server error');
      process.exit(1);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received.');
      server.close(async () => {
        try {
          await db.closeConnection();
          process.exit(0);
        } catch {
          process.exit(1);
        }
      });
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
};

startServer();
