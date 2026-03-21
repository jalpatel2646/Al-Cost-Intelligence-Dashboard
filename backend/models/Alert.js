/**
 * Alert Model
 * Persists triggered alerts so they survive server restarts.
 */

const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    severity: {
      type:    String,
      enum:    ['low', 'medium', 'high'],
      default: 'medium',
    },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    metric:  { type: String },
    rule:    { type: String }, // which detection rule fired
    dismissed: {
      type:    Boolean,
      default: false,
    },
    snapshot: {
      type: mongoose.Schema.Types.Mixed, // raw data snapshot that caused the alert
    },
  },
  { timestamps: true }
);

// Index for fast queries by user + dismissed status
alertSchema.index({ userId: 1, dismissed: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
