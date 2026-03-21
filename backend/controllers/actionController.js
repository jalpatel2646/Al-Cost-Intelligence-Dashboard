/**
 * Action Controller
 * Manages autonomous action recommendations: list, create, apply.
 */

const Action = require('../models/Action');

const memActions = [];

// ── GET /api/actions ─────────────────────────────────────────────────────
const getActions = async (req, res, next) => {
  try {
    const docs = await Action.find({ userId: req.user?.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.json({ success: true, data: docs });
  } catch (_err) {
    res.json({ success: true, data: memActions });
  }
};

// ── POST /api/actions ────────────────────────────────────────────────────
const createAction = async (req, res, next) => {
  const { title, description, type, risk, impact, confidence, beforeCost, afterCost, relatedInsightType } = req.body;
  try {
    const doc = await Action.create({ userId: req.user?.id, title, description, type, risk, impact, confidence, beforeCost, afterCost, relatedInsightType });
    res.status(201).json({ success: true, data: doc });
  } catch (_err) {
    const action = { id: Date.now().toString(), title, description, type, risk, impact, confidence, beforeCost, afterCost, applied: false, createdAt: new Date().toISOString() };
    memActions.unshift(action);
    res.status(201).json({ success: true, data: action });
  }
};

// ── PATCH /api/actions/:id/apply ─────────────────────────────────────────
const applyAction = async (req, res, next) => {
  try {
    const doc = await Action.findByIdAndUpdate(
      req.params.id,
      { applied: true, appliedAt: new Date() },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: 'Action not found' });
    res.json({ success: true, data: doc });
  } catch (_err) {
    const a = memActions.find(x => x.id === req.params.id);
    if (a) { a.applied = true; a.appliedAt = new Date().toISOString(); }
    res.json({ success: true });
  }
};

module.exports = { getActions, createAction, applyAction };
