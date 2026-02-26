const { kafka } = require('./client');
const { logger } = require('../config/logger');

const producer = kafka.producer();
let isConnected = false;

async function connectProducer() {
  if (isConnected) {
    return;
  }

  try {
    await producer.connect();
    isConnected = true;
    logger.info('Kafka producer connected');
  } catch (error) {
    logger.error('Kafka producer connection failed', { error: error.message });
    throw error;
  }
}

async function publishEvent(topic, payload) {
  if (!isConnected) {
    await connectProducer();
  }

  await producer.send({
    topic,
    messages: [{ value: JSON.stringify(payload) }]
  });
}

async function disconnectProducer() {
  if (!isConnected) {
    return;
  }

  await producer.disconnect();
  isConnected = false;
}

module.exports = { connectProducer, publishEvent, disconnectProducer };
