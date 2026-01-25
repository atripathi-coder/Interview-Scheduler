// testWebhook.js
const crypto = require('crypto');
const axios = require('axios');

const signingKey = 'IIZ_86t_Qs8vQrICzChfDzEpJ3u_Hk3Calklyf1Hl-4';
const body = {
  event: 'invitee.created',
  payload: {
    invitee: {
      email: 'alice@example.com',
      name: 'Alice Johnson'
    }
  }
};

// Generate HMAC-SHA256 digest
const hmac = crypto.createHmac('sha256', signingKey);
hmac.update(JSON.stringify(body));
const signature = hmac.digest('hex');

// Send the request
axios.post('http://localhost:12000/webhooks/calendly-webhook', body, {
  headers: {
    'Content-Type': 'application/json',
    'x-calendly-webhook-signature': signature
  }
}).then(res => {
  console.log('✅ Success:', res.data);
}).catch(err => {
  console.error('❌ Error:', err.response?.data || err.message);
});
