require('dotenv').config();

const { loadEnv } = require('./config/environment');
const { connectDB } = require('./config/database');
const { createApp } = require('./app');
const { logger } = require('./utils/logger');

async function start() {
  const env = loadEnv();
  const app = createApp(env);

  await connectDB(env.MONGODB_URI, env.MONGODB_DB_NAME);

  app.listen(env.PORT, () => {
    logger.info(`Blumaq Diamonds API listening on port ${env.PORT} [${env.NODE_ENV}]`);
  });
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
