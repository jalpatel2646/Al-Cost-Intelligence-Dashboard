/**
 * Data Controller
 * Exposes the Data Agent's generated snapshots and historical data.
 */

const Snapshot               = require('../models/Snapshot');
const { generateSnapshot }   = require('../utils/dataSimulator');
const { runAnalysisEngine }  = require('../utils/analysisEngine');
const { runDecisionEngine }  = require('../utils/decisionEngine');

// In-memory ring buffer for history (used when MongoDB is unavailable)
const memHistory = [];
const MAX_MEM    = 100;

// ── GET /api/data/snapshot ───────────────────────────────────────────────
const getSnapshot = async (req, res, next) => {
  try {
    const snap = generateSnapshot();

    // Persist to MongoDB (non-blocking — ignore failure)
    Snapshot.create({ userId: req.user?.id, ...snap }).catch(() => {});

    // Keep in-memory history
    memHistory.push(snap);
    if (memHistory.length > MAX_MEM) memHistory.shift();

    res.json({ success: true, data: snap });
  } catch (err) {
    next(err);
  }
};

// ── GET /api/data/history ────────────────────────────────────────────────
const getHistory = async (req, res, next) => {
  const limit = Math.min(parseInt(req.query.limit) || 30, 100);
  try {
    const docs = await Snapshot.find({ userId: req.user?.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json({ success: true, data: docs.reverse() });
  } catch (_err) {
    // Fallback to in-memory
    res.json({ success: true, data: memHistory.slice(-limit) });
  }
};

// ── POST /api/data/analyze ───────────────────────────────────────────────
// Full pipeline: snapshot → analysis → decision
const analyzeSnapshot = async (req, res, next) => {
  try {
    const snap     = generateSnapshot();
    const history  = memHistory.slice(-10);
    const { alerts, insights } = runAnalysisEngine(snap, history);
    const actions  = runDecisionEngine(insights, snap);

    memHistory.push(snap);
    if (memHistory.length > MAX_MEM) memHistory.shift();

    res.json({
      success:  true,
      snapshot: snap,
      alerts,
      insights,
      actions,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSnapshot, getHistory, analyzeSnapshot };
