const { EVENTS } = require('../../../constants/events');

const env = {
  port: Number(process.env.PORT || 3002),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/order_service',
  kafkaBrokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  kafkaClientId: process.env.KAFKA_CLIENT_ID || 'order-service',
  logLevel: process.env.LOG_LEVEL || 'info',
  events: EVENTS
};

module.exports = { env };
