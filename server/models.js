const { Schema, model } = require('mongoose');
const { randomBytes } = require('crypto');

const CATEGORIES = ['Classroom Maintenance', 'Laboratory Equipment', 'Electricity', 'Internet Connectivity', 'Cleanliness', 'Administrative', 'Other'];
const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const complaintSchema = new Schema({
  complaintId: { type: String, unique: true, default: () => 'CMP-' + randomBytes(4).toString('hex').toUpperCase() },
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  category: { type: String, enum: CATEGORIES, required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  location: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: STATUSES, default: 'Pending' },
  resolution: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true, toJSON: { virtuals: true } });

complaintSchema.virtual('feedback', { ref: 'Feedback', localField: '_id', foreignField: 'complaint', justOne: true });

const feedbackSchema = new Schema({
  complaint: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true, unique: true },
  student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 500, default: '' }
}, { timestamps: true });

module.exports = {
  CATEGORIES, STATUSES,
  User: model('User', userSchema),
  Complaint: model('Complaint', complaintSchema),
  Feedback: model('Feedback', feedbackSchema)
};
