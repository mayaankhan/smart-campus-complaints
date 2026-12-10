const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { User, Complaint } = require('../models');
const { auth, allow, str } = require('../middleware');

router.use(auth, allow('admin'));

router.get('/stats', async (req, res) => {
  const group = (field) => Complaint.aggregate([{ $group: { _id: '$' + field, count: { $sum: 1 } } }]);
  const [byStatus, byCategory] = await Promise.all([group('status'), group('category')]);
  res.json({ total: byStatus.reduce((n, s) => n + s.count, 0), byStatus, byCategory });
});

router.get('/users', async (req, res) => res.json(await User.find().sort('-createdAt')));

router.post('/users', async (req, res) => {
  const password = str(req.body.password);
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  const user = await User.create({
    name: str(req.body.name), email: str(req.body.email),
    password: await bcrypt.hash(password, 12), role: 'admin'
  });
  res.status(201).json({ _id: user._id });
});

router.patch('/users/:id', async (req, res) => {
  if (req.params.id === String(req.user._id)) return res.status(400).json({ message: 'You cannot deactivate yourself' });
  const user = await User.findByIdAndUpdate(req.params.id, { active: req.body.active === true }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

module.exports = router;
