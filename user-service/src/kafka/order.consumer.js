const { kafka } = require('./client');
const { env } = require('../config/env');
const { logger } = require('../config/logger');
const { User } = require('../models/user.model');
const { ProcessedEvent } = require('../models/processed-event.model');

const consumer = kafka.consumer({ groupId: env.kafkaGroupId });

async function connectOrderConsumer() {
  await consumer.connect();
  await consumer.subscribe({ topic: env.events.ORDER_CREATED, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const value = message.value ? JSON.parse(message.value.toString()) : {};
      const eventId = value.eventId;
      const userId = value.userId;

      if (!eventId || !userId) {
        logger.warn('Skipping malformed order-created event', { topic });
        return;
      }

      const alreadyProcessed = await ProcessedEvent.findOne({ eventId });
      if (alreadyProcessed) {
        logger.info('Skipping duplicate event', { eventId });
        return;
      }

      await User.findByIdAndUpdate(userId, { $inc: { orderCount: 1 } });
      await ProcessedEvent.create({ eventId, topic });
      logger.info('User orderCount incremented from order-created event', { userId, eventId });
    }
  });
}

async function disconnectOrderConsumer() {
  await consumer.disconnect();
}

module.exports = { connectOrderConsumer, disconnectOrderConsumer };
