/**
 * Action Model
 * Stores autonomous action recommendations and their execution status.
 */

const mongoose = require('mongoose');

const actionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    },
    title:       { type: String, required: true },
    description: { type: String },
    type: {
      type: String,
      enum: ['scale_down', 'restart_services', 'failover', 'vendor_switch', 'optimize_cache', 'other'],
    },
    risk: {
      type:    String,
      enum:    ['low', 'medium', 'high'],
      default: 'medium',
    },
    impact:     { type: String },
    confidence: { type: Number, min: 0, max: 100 },
    beforeCost: { type: Number },
    afterCost:  { type: Number },
    applied: {
      type:    Boolean,
      default: false,
    },
    appliedAt: { type: Date },
    relatedInsightType: { type: String },
  },
  { timestamps: true }
);

actionSchema.index({ userId: 1, applied: 1, createdAt: -1 });

module.exports = mongoose.model('Action', actionSchema);
