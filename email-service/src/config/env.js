const { EVENTS } = require('../../../constants/events');

const env = {
  port: Number(process.env.PORT || 3003),
  kafkaBrokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  kafkaClientId: process.env.KAFKA_CLIENT_ID || 'email-service',
  kafkaGroupId: process.env.KAFKA_GROUP_ID || 'email-service-group',
  maxRetries: Number(process.env.MAX_RETRIES || 3),
  logLevel: process.env.LOG_LEVEL || 'info',
  events: EVENTS
};

module.exports = { env };
