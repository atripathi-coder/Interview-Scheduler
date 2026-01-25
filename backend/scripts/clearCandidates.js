require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Candidate = require('../models/Candidate'); // adjust the path if needed

mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    const result = await Candidate.deleteMany({});
    console.log(`🗑️ Deleted ${result.deletedCount} candidates.`);
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
  });
