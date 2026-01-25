// routes/candidateRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Candidate = require('../models/Candidate');

// 📌 GET /api/candidates with optional status filter and pagination
router.get('/', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = status && status !== 'all' ? { status } : {};

    const candidates = await Candidate.find(query)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .sort({ createdAt: -1 });

    const count = await Candidate.countDocuments(query);

    res.json({
      candidates,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page)
    });
  } catch (err) {
    console.error('Candidate fetch error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Other controller imports
const {
  getStats,
  updateCandidateStatus,
  addCandidate
} = require('../controllers/candidateController');

// ✅ Define remaining routes
router.get('/stats', auth, getStats);
router.post('/', auth, addCandidate);
router.put('/:id/status', auth, updateCandidateStatus);

module.exports = router;
