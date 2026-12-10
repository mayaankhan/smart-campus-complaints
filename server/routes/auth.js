const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const { auth, str } = require('../middleware');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many attempts, try again later' } });

const session = (u) => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '8h' }),
  user: { _id: u._id, name: u.name, email: u.email, role: u.role }
});

router.post('/register', limiter, async (req, res) => {
  const password = str(req.body.password);
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  // role is never read from the request: public sign-up creates students only
  const user = await User.create({ name: str(req.body.name), email: str(req.body.email), password: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
});

router.post('/login', limiter, async (req, res) => {
  const user = await User.findOne({ email: str(req.body.email).toLowerCase() }).select('+password');
  const ok = user && user.active && (await bcrypt.compare(str(req.body.password), user.password));
  if (!ok) return res.status(401).json({ message: 'Invalid email or password' });
  res.json(session(user));
});

router.get('/me', auth, (req, res) => res.json(req.user));

module.exports = router;
