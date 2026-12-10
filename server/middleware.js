const jwt = require('jsonwebtoken');
const { User } = require('./models');

// Verifies the token and re-checks the account on every request
exports.auth = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
  } catch {
    req.user = null;
  }
  if (!req.user || !req.user.active) return res.status(401).json({ message: 'Please log in again' });
  next();
};

exports.allow = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: 'Access denied' });

// Accept only strings from the client (blocks query-operator injection)
exports.str = (v) => (typeof v === 'string' ? v.trim() : '');
