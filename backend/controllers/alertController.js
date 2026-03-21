/**
 * Alert Controller
 * Manages alerts: list, create, dismiss.
 */

const Alert = require('../models/Alert');

// In-memory fallback
const memAlerts = [];

// ── GET /api/alerts ──────────────────────────────────────────────────────
const getAlerts = async (req, res, next) => {
  try {
    const docs = await Alert.find({ userId: req.user?.id, dismissed: false })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ success: true, data: docs });
  } catch (_err) {
    res.json({ success: true, data: memAlerts.filter(a => !a.dismissed) });
  }
};

// ── POST /api/alerts ─────────────────────────────────────────────────────
const createAlert = async (req, res, next) => {
  const { severity, title, message, metric, rule, snapshot } = req.body;
  try {
    const doc = await Alert.create({ userId: req.user?.id, severity, title, message, metric, rule, snapshot });
    res.status(201).json({ success: true, data: doc });
  } catch (_err) {
    const alert = { id: Date.now().toString(), severity, title, message, metric, rule, dismissed: false, createdAt: new Date().toISOString() };
    memAlerts.unshift(alert);
    res.status(201).json({ success: true, data: alert });
  }
};

// ── PATCH /api/alerts/:id/dismiss ────────────────────────────────────────
const dismissAlert = async (req, res, next) => {
  try {
    const doc = await Alert.findByIdAndUpdate(req.params.id, { dismissed: true }, { new: true });
    if (!doc) return res.status(404).json({ error: 'Alert not found' });
    res.json({ success: true, data: doc });
  } catch (_err) {
    const a = memAlerts.find(x => x.id === req.params.id);
    if (a) a.dismissed = true;
    res.json({ success: true });
  }
};

// ── DELETE /api/alerts ───────────────────────────────────────────────────
const clearAlerts = async (req, res, next) => {
  try {
    await Alert.updateMany({ userId: req.user?.id }, { dismissed: true });
    res.json({ success: true, message: 'All alerts cleared' });
  } catch (_err) {
    memAlerts.forEach(a => { a.dismissed = true; });
    res.json({ success: true, message: 'All alerts cleared' });
  }
};

module.exports = { getAlerts, createAlert, dismissAlert, clearAlerts };
