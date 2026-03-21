const express = require('express');
const router  = express.Router();
const { getAlerts, createAlert, dismissAlert, clearAlerts } = require('../controllers/alertController');
const { protect } = require('../middleware/authMiddleware');

// GET    /api/alerts
router.get('/',              protect, getAlerts);

// POST   /api/alerts
router.post('/',             protect, createAlert);

// PATCH  /api/alerts/:id/dismiss
router.patch('/:id/dismiss', protect, dismissAlert);

// DELETE /api/alerts
router.delete('/',           protect, clearAlerts);

module.exports = router;
