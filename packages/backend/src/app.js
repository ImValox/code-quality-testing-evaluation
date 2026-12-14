const bodyParser = require('body-parser');
const cors = require('cors');
const express = require('express');
const pinoHttp = require('pino-http');

const { env } = require('./config/env');
const logger = require('./config/logger');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(
  cors({
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    origin: env.CORS_ORIGIN
  })
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use(pinoHttp({ logger }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes setup
app.use('/api/auth', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api', productRoutes);

app.use((err, req, res, _next) => {
  logger.error(err);
  res.status(500).send('Something broke!');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

module.exports = app;
