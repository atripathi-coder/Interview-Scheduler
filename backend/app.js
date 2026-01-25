require('dotenv').config({ path: './.env' });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
const calendlyWebhook = require('./services/CalendlyWebhook'); // ✅ Imported correctly

// Middleware
app.use(cors({
    origin: 'http://localhost:3000', // Frontend URL (update if needed)
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
  }));
  
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/candidates', require('./routes/candidateRoutes'));
app.use('/api/auth', authRoutes);
app.use('/webhooks', calendlyWebhook); // ✅ Mounted once

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 12000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));