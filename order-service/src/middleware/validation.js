function validateCreateOrder(req, res, next) {
  const { userId, items, totalPrice } = req.body;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ message: 'userId is required and must be a string' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'items is required and must be a non-empty array' });
  }

  const invalidItem = items.find(
    (item) =>
      !item ||
      typeof item.name !== 'string' ||
      typeof item.quantity !== 'number' ||
      item.quantity <= 0 ||
      typeof item.price !== 'number' ||
      item.price < 0
  );

  if (invalidItem) {
    return res.status(400).json({ message: 'each item must contain valid name, quantity, and price' });
  }

  if (typeof totalPrice !== 'number' || totalPrice < 0) {
    return res.status(400).json({ message: 'totalPrice is required and must be a non-negative number' });
  }

  next();
}

module.exports = { validateCreateOrder };
