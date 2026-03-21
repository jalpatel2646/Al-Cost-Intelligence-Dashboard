/**
 * Report Controller
 * Assembles a full operational report from recent alerts, actions, and snapshots.
 */

const Alert    = require('../models/Alert');
const Action   = require('../models/Action');
const Snapshot = require('../models/Snapshot');

const generateReport = async (req, res, next) => {
  try {
    const uid = req.user?.id;

    const [alerts, actions, snapshots] = await Promise.all([
      Alert.find({ userId: uid }).sort({ createdAt: -1 }).limit(20).lean().catch(() => []),
      Action.find({ userId: uid }).sort({ createdAt: -1 }).limit(20).lean().catch(() => []),
      Snapshot.find({ userId: uid }).sort({ createdAt: -1 }).limit(50).lean().catch(() => []),
    ]);

    const applied       = actions.filter(a => a.applied);
    const totalSavings  = applied.reduce((s, a) => s + ((a.beforeCost || 0) - (a.afterCost || 0)), 0);
    const latestSnap    = snapshots[0];

    const report = {
      meta: {
        generatedAt:  new Date().toISOString(),
        generatedBy:  req.user?.name || 'Unknown',
        userId:       uid,
        reportVersion: '1.0.0',
      },
      summary: {
        currentCostPerHour:      latestSnap?.cost       ?? null,
        currentEfficiency:       latestSnap?.efficiency ?? null,
        currentUsage:            latestSnap?.usage       ?? null,
        currentSLA:              latestSnap?.sla         ?? null,
        totalAlertsLogged:       alerts.length,
        alertsByLevel: {
          high:   alerts.filter(a => a.severity === 'high').length,
          medium: alerts.filter(a => a.severity === 'medium').length,
          low:    alerts.filter(a => a.severity === 'low').length,
        },
        totalActionsRecommended: actions.length,
        actionsApplied:          applied.length,
        estimatedTotalSavings:   `$${totalSavings.toFixed(2)}/hr`,
      },
      alerts:    alerts.slice(0, 10),
      actions,
      snapshots: snapshots.slice(0, 20).reverse(),
    };

    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

module.exports = { generateReport };
