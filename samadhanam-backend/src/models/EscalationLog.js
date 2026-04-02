const mongoose = require('mongoose');

const escalationLogSchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
    },
    fromLevel: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    toLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
    },
    fromAuthority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    toAuthority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reason: {
      type: String,
      enum: ['sla_breach', 'manual', 'corruption', 'high_priority'],
      required: true,
    },
    escalatedAt: {
      type: Date,
      default: Date.now,
    },
    notes: String,
  },
  {
    timestamps: true,
  }
);

escalationLogSchema.index({ complaintId: 1 });
escalationLogSchema.index({ escalatedAt: -1 });

const EscalationLog = mongoose.model('EscalationLog', escalationLogSchema);

module.exports = EscalationLog;
