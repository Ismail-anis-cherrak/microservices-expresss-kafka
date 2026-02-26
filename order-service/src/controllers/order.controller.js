const crypto = require('crypto');
const { Order } = require('../models/order.model');
const { publishEvent } = require('../kafka/producer');
const { env } = require('../config/env');

async function createOrder(req, res, next) {
  try {
    const { userId, items, totalPrice } = req.body;
    const order = await Order.create({
      userId,
      items,
      totalPrice,
      createdAt: new Date()
    });

    await publishEvent(env.events.ORDER_CREATED, {
      eventId: crypto.randomUUID(),
      orderId: order.id,
      userId: order.userId,
      items: order.items,
      totalPrice: order.totalPrice,
      createdAt: order.createdAt
    });

    return res.status(201).json(order);
  } catch (error) {
    return next(error);
  }
}

module.exports = { createOrder };
