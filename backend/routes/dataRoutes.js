const express = require('express');
const router  = express.Router();
const { getSnapshot, getHistory, analyzeSnapshot } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

// GET  /api/data/snapshot  — latest telemetry snapshot
router.get('/snapshot', protect, getSnapshot);

// GET  /api/data/history   — historical snapshots
router.get('/history',  protect, getHistory);

// POST /api/data/analyze   — full pipeline: snapshot + analysis + decisions
router.post('/analyze', protect, analyzeSnapshot);

module.exports = router;
