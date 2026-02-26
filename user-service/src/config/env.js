const { EVENTS } = require('../../../constants/events');

const env = {
  port: Number(process.env.PORT || 3001),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/user_service',
  kafkaBrokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  kafkaClientId: process.env.KAFKA_CLIENT_ID || 'user-service',
  kafkaGroupId: process.env.KAFKA_GROUP_ID || 'user-service-group',
  logLevel: process.env.LOG_LEVEL || 'info',
  events: EVENTS
};

module.exports = { env };
