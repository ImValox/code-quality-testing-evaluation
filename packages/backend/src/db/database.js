const sqlite3 = require('sqlite3').verbose();

const { env } = require('../config/env');
const logger = require('../config/logger');
const initDatabase = require('./migrations/init');

const state = { db: null };

const DB_PATH = env.DB_PATH;

const connect = async () => {
  if (state.db) {
    return state.db;
  }

  return new Promise((resolve, reject) => {
    try {
      const fs = require('node:fs');

      if (fs.existsSync(DB_PATH)) {
        const stats = fs.statSync(DB_PATH);
        logger.debug({ size: stats.size }, 'Database file size');

        const files = fs.readdirSync(__dirname);
        logger.debug({ files: files.length }, 'Files in db directory');
      }

      state.db = new sqlite3.Database(DB_PATH, async (err) => {
        if (err) {
          logger.error({ err }, 'Error connecting to database');
          reject(err);
          return;
        }

        logger.info('Connected to SQLite database');

        try {
          await initDatabase(state.db);
          logger.info('Database initialized');
          resolve(state.db);
        } catch (error) {
          logger.error({ err: error }, 'Error initializing database');
          reject(error);
        }
      });
    } catch (error) {
      logger.error({ err: error }, 'Failed to create database connection');
      reject(error);
    }
  });
};

// Get database instance - throws error if not connected
const getDb = () => {
  if (!state.db) {
    throw new Error('Database not connected. Call connect() first.');
  }
  return state.db;
};

const closeConnection = () => {
  return new Promise((resolve, reject) => {
    if (!state.db) {
      resolve();
      return;
    }

    state.db.close((err) => {
      if (err) {
        logger.error({ err }, 'Error closing database');
        reject(err);
        return;
      }
      state.db = null;
      resolve();
    });
  });
};

module.exports = {
  closeConnection,
  connect,
  getDb
};
