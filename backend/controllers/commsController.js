require('dotenv').config();
const sgMail = require('@sendgrid/mail');
const { client: twilioClient, whatsappNumber } = require('../config/twilio');
const { createCalendlyLink } = require('../utils/calendly');

sgMail.setApiKey(process.env.SENDGRID_API_KEY);
const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL;

// 📧 Email Sending (Only if status is 'Pending')
const sendEmail = async (candidate) => {
  if (candidate.status !== 'Pending') {
    console.log(`⚠️ Skipping email for ${candidate.name}, invalid status: ${candidate.status}`);
    return;
  }

  try {
    const bookingUrl = await createCalendlyLink(candidate.email);
    if (!bookingUrl) throw new Error('Failed to generate Calendly link');

    const msg = {
        to: candidate.email,
        from: process.env.SENDGRID_FROM_EMAIL,
        subject: "Schedule Your Interview with Weekday", // No "Action Required"
        text: `Hello ${candidate.name}, please book your slot: ${candidate.calendlyLink}`,
        html: `
          <p>Hello ${candidate.name},</p>
          <p>You’re invited to schedule an interview with ${candidate.company}.</p>
          <p>Click here to choose a time: <a href="${candidate.calendlyLink}">Schedule Now</a></p>
          <p>Best,<br>Weekday Team</p>
        `
      };

    await sgMail.send(msg);
    console.log(`📧 Email sent successfully to ${candidate.email}`);
  } catch (error) {
    console.error(`❌ Failed to send email to ${candidate.email}:`, error.response?.body?.errors || error.message);
  }
};

// 💬 WhatsApp Message (Only if status is 'Email Sent')
const sendWhatsApp = async (candidate) => {
  if (candidate.status !== 'Email Sent') {
    console.log(`⚠️ Skipping WhatsApp for ${candidate.name}, invalid status: ${candidate.status}`);
    return;
  }

  try {
    const bookingUrl = await createCalendlyLink(candidate.email);
    if (!bookingUrl) throw new Error('Failed to generate Calendly link');

    await twilioClient.messages.create({
      body: `Hi ${candidate.name}, confirm your interview slot before the deadline using this link: ${bookingUrl}`,
      from: `whatsapp:${whatsappNumber}`,
      to: `whatsapp:${candidate.phone}`,
    });

    console.log(`💬 WhatsApp sent to ${candidate.phone}`);
  } catch (error) {
    console.error(`❌ Failed to send WhatsApp to ${candidate.phone}`, error);
  }
};

// 📞 Voice Call (Only if status is 'WhatsApp Sent')
const makeCall = async (candidate) => {
  if (candidate.status !== 'WhatsApp Sent') {
    console.log(`⚠️ Skipping call for ${candidate.name}, invalid status: ${candidate.status}`);
    return;
  }

  try {
    const call = await twilioClient.calls.create({
      twiml: `<Response><Say>Hello ${candidate.name}, this is a reminder to confirm your interview slot before the deadline. Thank you!</Say></Response>`,
      to: candidate.phone,
      from: process.env.TWILIO_PHONE_CALLER || '+15017122661',
    });

    console.log(`📞 Call initiated to ${candidate.phone}, SID: ${call.sid}`);
  } catch (error) {
    console.error(`❌ Failed to call ${candidate.phone}`, error);
  }
};

module.exports = {
  sendEmail,
  sendWhatsApp,
  makeCall,
};
