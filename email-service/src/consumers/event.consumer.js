const { kafka } = require('../kafka/client');
const { env } = require('../config/env');
const { logger } = require('../config/logger');
const { withRetry } = require('./retry');

const consumer = kafka.consumer({ groupId: env.kafkaGroupId });
const processedEvents = new Set();

async function startConsumers() {
  await consumer.connect();
  await consumer.subscribe({ topic: env.events.USER_CREATED, fromBeginning: false });
  await consumer.subscribe({ topic: env.events.ORDER_CREATED, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      const value = message.value ? JSON.parse(message.value.toString()) : {};
      const eventId = value.eventId || `${topic}-${message.offset}`;

      if (processedEvents.has(eventId)) {
        logger.info('Skipping duplicate email event', { topic, eventId });
        return;
      }

      await withRetry(
        async () => {
          if (topic === env.events.USER_CREATED) {
            logger.info('Simulated welcome email sent', {
              to: value.email,
              userId: value.userId,
              eventId
            });
          }

          if (topic === env.events.ORDER_CREATED) {
            logger.info('Simulated order confirmation email sent', {
              userId: value.userId,
              orderId: value.orderId,
              totalPrice: value.totalPrice,
              eventId
            });
          }
        },
        env.maxRetries,
        logger,
        { topic, eventId }
      );

      processedEvents.add(eventId);
    }
  });

  logger.info('Email service consumer running');
}

async function stopConsumers() {
  await consumer.disconnect();
}

module.exports = { startConsumers, stopConsumers };
