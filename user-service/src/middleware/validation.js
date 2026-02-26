function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateCreateUser(req, res, next) {
  const { name, email } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).json({ message: 'name is required and must be a string' });
  }

  if (!email || typeof email !== 'string' || !isEmail(email)) {
    return res.status(400).json({ message: 'email is required and must be valid' });
  }

  next();
}

module.exports = { validateCreateUser };
