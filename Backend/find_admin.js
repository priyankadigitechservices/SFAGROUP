const mongoose = require('mongoose');
require('dotenv').config();
const { User } = require('./Models/userSchema');

async function check() {
  await mongoose.connect(process.env.DATABASE_URL);
  const users = await User.find({ role: 'division_admin' }).limit(5).lean();
  console.log(JSON.stringify(users, null, 2));
  process.exit(0);
}
check();
