const crypto = require('crypto');
const { User } = require('../models/user.model');
const { publishEvent } = require('../kafka/producer');
const { env } = require('../config/env');

async function createUser(req, res, next) {
  try {
    const { name, email } = req.body;
    const user = await User.create({ name, email, orderCount: 0 });

    await publishEvent(env.events.USER_CREATED, {
      eventId: crypto.randomUUID(),
      userId: user.id,
      name: user.name,
      email: user.email,
      orderCount: user.orderCount,
      createdAt: user.createdAt
    });

    return res.status(201).json(user);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'email already exists' });
    }

    return next(error);
  }
}

module.exports = { createUser };
