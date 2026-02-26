const express = require('express');
const { userRouter } = require('./routes/user.routes');
const { errorHandler, notFoundHandler } = require('./middleware/error-handler');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'user-service' });
});

app.use('/api/users', userRouter);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
