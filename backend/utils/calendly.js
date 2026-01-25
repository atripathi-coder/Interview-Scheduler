const axios = require('axios');

const createCalendlyLink = async (candidateEmail) => {
  try {
    const accessToken = process.env.CALENDLY_ACCESS_TOKEN;
    const eventUUID = process.env.REACT_APP_CALENDLY_EVENT_UUID;

    if (!accessToken) {
      console.error("❌ CALENDLY_ACCESS_TOKEN not set in environment!");
      return null;
    }

    if (!eventUUID || !/^[0-9a-fA-F\-]{36}$/.test(eventUUID)) {
      console.error("❌ Invalid or missing REACT_APP_CALENDLY_EVENT_UUID!");
      return null;
    }

    const eventTypeUrl = `https://api.calendly.com/event_types/${eventUUID}`;

    const response = await axios.post(
      'https://api.calendly.com/scheduling_links',
      {
        owner: eventTypeUrl,
        owner_type: 'EventType',
        configuration: {
          redirect_url: 'https://yourdomain.com/confirmation',
          name: candidateEmail
        },
        max_event_count: 1,
        invitees_can_choose_time: true
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const link = response.data.resource.booking_url;
    console.log('✅ Calendly link created:', link);
    return link;

  } catch (error) {
    const errData = error.response?.data || error.message;
    console.error('📛 Calendly API Error:', JSON.stringify(errData, null, 2));
    return null;
  }
};

module.exports = { createCalendlyLink };
