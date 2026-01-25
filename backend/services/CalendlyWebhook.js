const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Candidate = require('../models/Candidate');

// Verify Calendly webhook signature
const verifySignature = (req) => {
  const signature = req.headers['x-calendly-webhook-signature'];
  const signingKey = process.env.CALENDLY_WEBHOOK_SIGNING_KEY;
  
  if (!signature || !signingKey) return false;

  try {
    const hmac = crypto.createHmac('sha256', signingKey);
    hmac.update(JSON.stringify(req.body));
    const digest = hmac.digest('hex');

    // Convert both to buffers with hex encoding
    const signatureBuffer = Buffer.from(signature, 'hex');
    const digestBuffer = Buffer.from(digest, 'hex');

    return crypto.timingSafeEqual(signatureBuffer, digestBuffer);
  } catch (err) {
    console.error('Signature verification error:', err);
    return false;
  }
};

// Webhook endpoint
router.post('/calendly-webhook', async (req, res) => {
    console.log('🔔 Raw Webhook Payload:', JSON.stringify(req.body, null, 2));
    try {
      if (process.env.NODE_ENV === 'production' && !verifySignature(req)) {
        return res.status(401).send('Unauthorized');
      }
  
      const { event, payload } = req.body;
      console.log('🔔 Full Webhook Payload:', JSON.stringify(payload, null, 2));
  
      if (event === 'invitee.created') {
        const email = payload.email?.toLowerCase()?.trim();
        const eventDate = new Date(payload.scheduled_event?.start_time);
        
        const update = {
          status: 'Scheduled',
          scheduledTime: eventDate,
          rescheduleUrl: payload.reschedule_url,
          cancelUrl: payload.cancel_url,
          eventUri: payload.uri,
          $unset: { deadline: 1 }
        };
  
        const result = await Candidate.findOneAndUpdate(
          { email },
          update,
          { new: true, useFindAndModify: false }
        );
  
        console.log('📝 Database Update Result:', result);
        
        if (!result) {
          console.warn(`⚠️ No candidate found for email: ${email}`);
        }
      }
  
      res.status(200).send('OK');
    } catch (err) {
      console.error('❌ Webhook Processing Error:', err.stack);
      res.status(500).send('Internal Error');
    }
  });

module.exports = router;
