const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: { type: String, required: true },
  calendlyLink: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Email Sent', 'WhatsApp Sent', 'Called', 'Scheduled', 'Failed'],
    default: 'Pending'
  },
  contactAttempts: { type: Number, default: 0 },
  lastContacted: { type: Date },
  deadline: { type: Date },
  // New fields
  scheduledTime: { type: Date },
  rescheduleUrl: { type: String },
  cancelUrl: { type: String },
  eventUri: { type: String }
});

module.exports = mongoose.model('Candidate', candidateSchema);