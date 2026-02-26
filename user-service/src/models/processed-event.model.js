const mongoose = require('mongoose');

const processedEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    topic: { type: String, required: true }
  },
  { timestamps: true }
);

const ProcessedEvent = mongoose.model('ProcessedEvent', processedEventSchema);

module.exports = { ProcessedEvent };
