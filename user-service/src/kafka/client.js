const { Kafka, logLevel } = require('kafkajs');
const { env } = require('../config/env');

const kafka = new Kafka({
  clientId: env.kafkaClientId,
  brokers: env.kafkaBrokers,
  logLevel: logLevel.NOTHING
});

module.exports = { kafka };
