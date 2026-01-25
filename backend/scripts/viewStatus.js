// scripts/viewStatus.js

require('dotenv').config({ path: '../.env' }); // Ensure correct path to your .env
const mongoose = require('mongoose');
const Candidate = require('../models/Candidate');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('✅ Connected to MongoDB\n');

  const candidates = await Candidate.find({});

  const now = new Date();

  for (const c of candidates) {
    if (c.deadline && c.deadline < now && c.status !== 'Scheduled') {
      c.status = 'Rejected';
      await c.save();
    }
  
    let output = `👤 ${c.name} | ✉️ ${c.email} | 📞 ${c.phone} | Status: ${c.status} | Attempts: ${c.contactAttempts || 0}`;
    
    if (c.status === 'Scheduled' && c.interviewTime) {
      output += ` | 🕒 Interview: ${new Date(c.interviewTime).toLocaleString()}`;
    }

    if (c.rescheduleUrl) {
        output += ` | 🔄 Reschedule: ${c.rescheduleUrl}`;
    }
  
    if (c.deadline) {
      output += ` | ⏰ Deadline: ${new Date(c.deadline).toLocaleString()}`;
    }
  
    console.log(output);
  }

  mongoose.disconnect();
}).catch((err) => {
  console.error('❌ MongoDB connection error:', err);
});
