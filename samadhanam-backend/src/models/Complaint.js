const mongoose = require('mongoose');

const escalationHistorySchema = new mongoose.Schema({
  level: {
    type: Number,
    required: true,
    min: 0,
    max: 3,
  },
  escalatedAt: {
    type: Date,
    default: Date.now,
  },
  authority: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
});

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    anonymousId: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['road', 'drainage', 'water', 'sanitation', 'railway', 'electricity', 'pollution', 'other'],
      required: [true, 'Category is required'],
    },
    subCategory: {
      type: String,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    descriptionEn: {
      type: String,
    },
    mediaUrls: [
      {
        type: String,
      },
    ],
    mediaHashes: [
      {
        type: String,
      },
    ],
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
      address: String,
      district: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
    },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'assigned', 'in_progress', 'resolved', 'escalated', 'rejected'],
      default: 'submitted',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    escalationLevel: {
      type: Number,
      default: 0,
      min: 0,
      max: 3,
    },
    escalationHistory: [escalationHistorySchema],
    slaDeadline: {
      type: Date,
      required: true,
    },
    aiConfidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    isCorruption: {
      type: Boolean,
      default: false,
    },
    corruptionDetails: String,
    resolutionProofUrl: String,
    resolvedAt: Date,
    resolvedDescription: String,
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    duplicateOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ 'location.coordinates': '2dsphere' });
complaintSchema.index({ complaintId: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ district: 1, state: 1 });
complaintSchema.index({ slaDeadline: 1 });

complaintSchema.statics.generateComplaintId = async function () {
  const year = new Date().getFullYear();
  const count = await this.countDocuments();
  const seq = String(count + 1).padStart(6, '0');
  return `SAM-${year}-${seq}`;
};

complaintSchema.statics.generateAnonymousId = function () {
  return `ANON-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
