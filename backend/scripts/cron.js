require('dotenv').config({ path: '../.env' });
const cron = require('node-cron');
const mongoose = require('mongoose');
const Candidate = require('../models/Candidate');
const { sendEmail, sendWhatsApp, makeCall } = require('../controllers/commsController');

// ===== MongoDB Connection =====
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// ===== Enhanced Cron Job =====
cron.schedule('* * * * *', async () => {
  console.log('🕒 Cron job triggered at', new Date().toISOString());

  try {
    // Step 1: Reject expired candidates (excluding those already scheduled)
    const expired = await Candidate.updateMany(
      {
        deadline: { $lt: new Date() },
        status: { $nin: ['Scheduled', 'Rejected', 'Called'] }
      },
      { $set: { status: 'Rejected' } }
    );

    if (expired.modifiedCount > 0) {
      console.log(`🚫 ${expired.modifiedCount} candidate(s) marked as Rejected due to deadline expiry`);
    }

    // Step 2: Process active candidates
    const candidates = await Candidate.find({
      status: { $in: ['Pending', 'Email Sent', 'WhatsApp Sent'] },
      deadline: { $gt: new Date() }
    });

    console.log(`📋 Found ${candidates.length} candidate(s) to process`);

    for (const candidate of candidates) {
      try {
        switch (candidate.status) {
          case 'Pending':
            await sendEmail(candidate);
            candidate.status = 'Email Sent';
            break;

          case 'Email Sent':
            await sendWhatsApp(candidate);
            candidate.status = 'WhatsApp Sent';
            break;

          case 'WhatsApp Sent':
            await makeCall(candidate);
            candidate.status = 'Called';
            break;
        }

        candidate.contactAttempts += 1;
        candidate.lastContacted = new Date();
        await candidate.save();

        console.log(`✅ Updated ${candidate.name}: ${candidate.status}`);

      } catch (innerErr) {
        console.error(`⚠️ Error processing ${candidate.name}:`, innerErr.stack);
        // Optionally set status to 'Failed' if needed
        // candidate.status = 'Failed';
        // await candidate.save();
      }
    }

  } catch (err) {
    console.error('❌ Cron job failed:', err.stack);
  }
});
