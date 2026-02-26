require('dotenv').config();
const mongoose = require('mongoose');
const { app } = require('./app');
const { connectDb } = require('./config/db');
const { env } = require('./config/env');
const { logger } = require('./config/logger');
const { connectProducer, disconnectProducer } = require('./kafka/producer');
const { connectOrderConsumer, disconnectOrderConsumer } = require('./kafka/order.consumer');

let server;

async function start() {
  await connectDb();
  await connectProducer();
  await connectOrderConsumer();

  server = app.listen(env.port, () => {
    logger.info('User service listening', { port: env.port });
  });
}

async function shutdown(signal) {
  logger.info('Shutdown signal received', { signal });

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await disconnectOrderConsumer();
  await disconnectProducer();
  await mongoose.connection.close();
  process.exit(0);
}

start().catch((error) => {
  logger.error('User service failed to start', { error: error.message });
  process.exit(1);
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
