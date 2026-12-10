require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User } = require('./models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL;
  if (!(await User.exists({ email }))) {
    await User.create({ name: 'Campus Admin', email, role: 'admin', password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) });
  }
  console.log('Admin ready:', email);
  await mongoose.disconnect();
})();
