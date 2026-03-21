/**
 * Snapshot Model
 * Stores each operational data snapshot for historical analysis and reporting.
 */

const mongoose = require('mongoose');

const snapshotSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    tick:       { type: Number },
    cost:       { type: Number },   // $/hr
    usage:      { type: Number },   // % of provisioned capacity
    efficiency: { type: Number },   // machine efficiency %
    sla:        { type: String },   // HEALTHY | WARNING | AT RISK
    traffic:    { type: Number },   // requests/min
    latency:    { type: Number },   // ms
    errorRate:  { type: Number },   // %
  },
  { timestamps: true }
);

snapshotSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Snapshot', snapshotSchema);
