const express = require('express');
const { orderRouter } = require('./routes/order.routes');
const { errorHandler, notFoundHandler } = require('./middleware/error-handler');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'order-service' });
});

app.use('/api/orders', orderRouter);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
