const mongoose = require('mongoose');

const slaConfigSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['road', 'drainage', 'water', 'sanitation', 'railway', 'electricity', 'pollution', 'other'],
      required: true,
      unique: true,
    },
    slaHours: {
      type: Number,
      required: true,
      default: 72,
    },
    priorityWeights: {
      low: { type: Number, default: 1 },
      medium: { type: Number, default: 1.5 },
      high: { type: Number, default: 2 },
      critical: { type: Number, default: 3 },
    },
    escalationThreshold: {
      type: Number,
      default: 0.75,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const SlaConfig = mongoose.model('SlaConfig', slaConfigSchema);

module.exports = SlaConfig;
