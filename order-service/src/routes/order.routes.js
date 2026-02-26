const express = require('express');
const { createOrder } = require('../controllers/order.controller');
const { validateCreateOrder } = require('../middleware/validation');

const router = express.Router();

router.post('/', validateCreateOrder, createOrder);

module.exports = { orderRouter: router };
