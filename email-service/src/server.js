require('dotenv').config();
const { logger } = require('./config/logger');
const { startConsumers, stopConsumers } = require('./consumers/event.consumer');

async function start() {
  await startConsumers();
  logger.info('Email service started');
}

async function shutdown(signal) {
  logger.info('Shutdown signal received', { signal });
  await stopConsumers();
  process.exit(0);
}

start().catch((error) => {
  logger.error('Email service failed to start', { error: error.message });
  process.exit(1);
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
