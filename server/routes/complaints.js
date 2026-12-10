const router = require('express').Router();
const { Complaint, Feedback, User, CATEGORIES, STATUSES } = require('../models');
const { auth, allow, str } = require('../middleware');

router.use(auth);
const populate = [{ path: 'student', select: 'name email' }, { path: 'assignedTo', select: 'name' }, { path: 'feedback' }];

// Students see only their own complaints; admins see all
const scope = (req) => (req.user.role === 'admin' ? {} : { student: req.user._id });

router.get('/', async (req, res) => {
  const filter = scope(req);
  if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
  res.json(await Complaint.find(filter).populate(populate).sort('-createdAt'));
});

router.post('/', allow('student'), async (req, res) => {
  const { category, title, location, description } = req.body;
  const complaint = await Complaint.create({
    student: req.user._id,
    category: str(category), title: str(title), location: str(location), description: str(description)
  });
  res.status(201).json(complaint);
});

router.patch('/:id', allow('admin'), async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  const { status, assignedTo, resolution } = req.body;
  if (status !== undefined) complaint.status = str(status);
  if (resolution !== undefined) complaint.resolution = str(resolution);
  if (assignedTo !== undefined) {
    const id = str(assignedTo);
    if (id && !(await User.exists({ _id: id, role: 'admin', active: true })))
      return res.status(400).json({ message: 'Assignee must be an active staff member' });
    complaint.assignedTo = id || null;
  }
  await complaint.save();
  res.json(await complaint.populate(populate));
});

router.delete('/:id', async (req, res) => {
  const filter = { _id: req.params.id, ...scope(req) };
  if (req.user.role === 'student') filter.status = 'Pending';
  const complaint = await Complaint.findOneAndDelete(filter);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found or cannot be deleted' });
  await Feedback.deleteOne({ complaint: complaint._id });
  res.json({ message: 'Deleted' });
});

router.post('/:id/feedback', allow('student'), async (req, res) => {
  const complaint = await Complaint.findOne({ _id: req.params.id, student: req.user._id });
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (complaint.status !== 'Resolved') return res.status(400).json({ message: 'Feedback is allowed only after resolution' });
  const feedback = await Feedback.create({
    complaint: complaint._id, student: req.user._id,
    rating: Number(req.body.rating), comment: str(req.body.comment)
  });
  res.status(201).json(feedback);
});

module.exports = router;
