const jwt = require('jsonwebtoken');

const { env } = require('../config/env');
const logger = require('../config/logger');

const auth = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token.split(' ', 2)[1], env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    logger.warn({ err: error }, 'Auth error');
    res.status(401).json({ error: 'Failed to authenticate token' });
  }
};

module.exports = auth;
