/**
 * Run once to create an admin user:
 * node utils/seedAdmin.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const seedAdmin = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const exists = await User.findOne({ email: 'admin@mycampus.edu' });
  if (exists) {
    console.log('Admin user already exists');
    process.exit(0);
  }

  await User.create({
    name: 'Campus Admin',
    email: 'admin@mycampus.edu',
    password: 'admin123',
    department: 'Administration',
    year: 1,
    role: 'admin',
  });

  console.log('Admin created: admin@mycampus.edu / admin123');
  process.exit(0);
};

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
