const mongoose = require('mongoose');

const heatmapDataSchema = new mongoose.Schema(
  {
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    category: {
      type: String,
      enum: ['road', 'drainage', 'water', 'sanitation', 'railway', 'electricity', 'pollution', 'other'],
      required: true,
    },
    count: {
      type: Number,
      default: 1,
    },
    period: {
      type: String,
      required: true,
    },
    district: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    gridSize: {
      type: Number,
      default: 0.01,
    },
    avgResolutionTime: Number,
    resolvedCount: Number,
    pendingCount: Number,
  },
  {
    timestamps: true,
  }
);

heatmapDataSchema.index({ 'coordinates.coordinates': '2dsphere' });
heatmapDataSchema.index({ period: 1, category: 1 });
heatmapDataSchema.index({ district: 1, state: 1 });

const HeatmapData = mongoose.model('HeatmapData', heatmapDataSchema);

module.exports = HeatmapData;
