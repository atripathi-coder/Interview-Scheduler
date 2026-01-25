const Candidate = require('../models/Candidate');
const { sendEmail } = require('./commsController');
const { createCalendlyLink } = require('../utils/calendly');

// Get all candidates
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find();
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Add new candidate
exports.addCandidate = async (req, res) => {
    try {
      const calendlyLink = await createCalendlyLink(req.body.email);
      
      if (!calendlyLink) {
        console.error('❌ Calendly link generation failed for:', req.body.email);
        return res.status(400).json({ error: 'Failed to generate scheduling link' });
      }
  
      const newCandidate = new Candidate({
        ...req.body,
        calendlyLink,
        deadline: new Date(Date.now() + 24 * 60 * 60 * 1000)
      });
  
      await newCandidate.save();
      
      // Send initial email with calendly link
      await sendEmail(newCandidate); 
      
      res.status(201).json(newCandidate);
  
    } catch (err) {
      console.error('❌ Candidate creation error:', err.stack);
      res.status(500).json({ 
        error: 'Internal server error',
        message: err.message 
      });
    }
  };
// Update status
exports.updateCandidateStatus = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      {
        $set: { status: req.body.status },
        $inc: { contactAttempts: 1 },
      },
      { new: true }
    );
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    res.status(400).json({ error: 'Update failed' });
  }
};



exports.getStats = async (req, res) => {
  try {
    const pendingStatuses = ['Pending', 'Email Sent', 'WhatsApp Sent', 'Called'];

    const stats = await Candidate.aggregate([
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                scheduled: { $sum: { $cond: [{ $eq: ['$status', 'Scheduled'] }, 1, 0] } },
                contacted: { $sum: { $cond: [{ $eq: ['$status', 'Contacted'] }, 1, 0] } },
                rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
                scheduledLast24Hours: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ['$status', 'Scheduled'] },
                          { $gte: ['$createdAt', new Date(Date.now() - 24 * 60 * 60 * 1000)] }
                        ]
                      },
                      1,
                      0
                    ]
                  }
                }
              }
            }
          ],
          pending: [
            {
              $match: { status: { $in: pendingStatuses } }
            },
            {
              $count: 'pendingCount'
            }
          ]
        }
      }
    ]);

    const summary = stats[0].summary[0] || {};
    const pendingCount = stats[0].pending[0]?.pendingCount || 0;

    res.json({
      totalCandidates: summary.total || 0,
      scheduledCount: summary.scheduled || 0,
      pendingCount,
      contactedCount: summary.contacted || 0,
      rejectedCount: summary.rejected || 0,
      scheduledLast24Hours: summary.scheduledLast24Hours || 0,
      targetLast24Hours: 20,
      statusDistribution: [
        { name: 'Scheduled', value: summary.scheduled || 0, color: '#10B981' },
        { name: 'Pending', value: pendingCount, color: '#F59E0B' },
        { name: 'Contacted', value: summary.contacted || 0, color: '#3B82F6' },
        { name: 'Rejected', value: summary.rejected || 0, color: '#EF4444' }
      ]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};
