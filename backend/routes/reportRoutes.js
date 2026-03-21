const express = require('express');
const router  = express.Router();
const { generateReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/report
router.get('/', protect, generateReport);

module.exports = router;
