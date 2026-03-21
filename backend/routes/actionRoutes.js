const express = require('express');
const router  = express.Router();
const { getActions, createAction, applyAction } = require('../controllers/actionController');
const { protect } = require('../middleware/authMiddleware');

// GET   /api/actions
router.get('/',            protect, getActions);

// POST  /api/actions
router.post('/',           protect, createAction);

// PATCH /api/actions/:id/apply
router.patch('/:id/apply', protect, applyAction);

module.exports = router;
