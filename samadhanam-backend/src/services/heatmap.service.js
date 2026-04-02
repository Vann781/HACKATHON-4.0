const HeatmapData = require('../models/HeatmapData');
const Complaint = require('../models/Complaint');

class HeatmapService {
  async aggregateData(period = 'monthly') {
    try {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      startDate.setHours(0, 0, 0, 0);

      const periodStr = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}`;

      const pipeline = [
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $geoNear: {
            near: { type: 'Point', coordinates: [0, 0] },
            distanceField: 'distance',
            spherical: false,
          },
        },
        {
          $group: {
            _id: {
              grid: {
                $concat: [
                  { $toString: { $floor: { $multiply: [{ $arrayElemAt: ['$location.coordinates', 0] }, 100] } } },
                  '_',
                  { $toString: { $floor: { $multiply: [{ $arrayElemAt: ['$location.coordinates', 1] }, 100] } } },
                ],
              },
              category: '$category',
              district: '$location.district',
              state: '$location.state',
            },
            count: { $sum: 1 },
            avgResolutionTime: { $avg: '$resolutionTime' },
            resolvedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
            },
            pendingCount: {
              $sum: { $cond: [{ $ne: ['$status', 'resolved'] }, 1, 0] },
            },
            coordinates: { $first: '$location.coordinates' },
          },
        },
        {
          $project: {
            _id: 0,
            grid: '$_id.grid',
            category: '$_id.category',
            district: '$_id.district',
            state: '$_id.state',
            count: 1,
            avgResolutionTime: 1,
            resolvedCount: 1,
            pendingCount: 1,
            coordinates: 1,
          },
        },
      ];

      const results = await Complaint.aggregate(pipeline);

      const bulkOps = results.map((result) => ({
        updateOne: {
          filter: {
            period: periodStr,
            category: result.category,
            district: result.district,
            state: result.state,
            gridSize: 0.01,
          },
          update: {
            $set: {
              coordinates: {
                type: 'Point',
                coordinates: result.coordinates,
              },
              count: result.count,
              avgResolutionTime: result.avgResolutionTime,
              resolvedCount: result.resolvedCount,
              pendingCount: result.pendingCount,
            },
            $setOnInsert: {
              period: periodStr,
              category: result.category,
              district: result.district,
              state: result.state,
              gridSize: 0.01,
            },
          },
          upsert: true,
        },
      }));

      if (bulkOps.length > 0) {
        await HeatmapData.bulkWrite(bulkOps);
      }

      return { success: true, count: results.length };
    } catch (error) {
      console.error('Heatmap aggregation error:', error);
      throw error;
    }
  }

  async getHeatmapData(filters = {}) {
    const query = {};

    if (filters.district) {
      query.district = filters.district;
    }

    if (filters.state) {
      query.state = filters.state;
    }

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.period) {
      query.period = filters.period;
    }

    const data = await HeatmapData.find(query).limit(10000);

    return data.map((item) => ({
      id: item._id,
      coordinates: item.coordinates.coordinates,
      category: item.category,
      count: item.count,
      district: item.district,
      state: item.state,
      period: item.period,
      intensity: this.calculateIntensity(item.count),
    }));
  }

  calculateIntensity(count) {
    if (count > 100) return 'critical';
    if (count > 50) return 'high';
    if (count > 20) return 'medium';
    return 'low';
  }

  async getTrends(category, state, period = '6months') {
    const months = period === '6months' ? 6 : 12;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const trends = await Complaint.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          'location.state': state,
          ...(category && { category }),
        },
      },
      {
        $group: {
          _id: {
            month: { $month: '$createdAt' },
            year: { $year: '$createdAt' },
            category: '$category',
            status: '$status',
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 },
      },
    ]);

    return trends;
  }
}

module.exports = new HeatmapService();
