const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/weekday';

const users = [
  {
    name: "Ram",
    email: "ram@weekday.com",
    password: "test123",
    role: "intern",
  },
  {
    name: "Shyam",
    email: "shyam@weekday.com",
    password: "shyampassword123",
    role: "intern",
  },
  {
    name: "Admin User",
    email: "admin@weekday.com",
    password: "adminpassword123",
    role: "admin",
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    await User.deleteMany({});

    // ✅ Let model middleware hash the password
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
    }

    console.log('✅ Users seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();
