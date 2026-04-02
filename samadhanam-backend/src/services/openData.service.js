const Complaint = require('../models/Complaint');
const User = require('../models/User');

class OpenDataService {
  async getAnonymizedData(filters = {}) {
    const query = {
      status: filters.status || 'resolved',
    };

    if (filters.district) {
      query['location.district'] = filters.district;
    }

    if (filters.state) {
      query['location.state'] = filters.state;
    }

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.fromDate) {
      query.createdAt = { $gte: new Date(filters.fromDate) };
    }

    if (filters.toDate) {
      query.createdAt = {
        ...query.createdAt,
        $lte: new Date(filters.toDate),
      };
    }

    const complaints = await Complaint.find(query)
      .select('-reporterId -mediaUrls -mediaHashes')
      .populate('assignedTo', 'role')
      .lean();

    return complaints.map((c) => ({
      complaintId: c.complaintId,
      category: c.category,
      subCategory: c.subCategory,
      description: c.descriptionEn || c.description,
      location: {
        district: c.location.district,
        state: c.location.state,
        approximate: true,
      },
      status: c.status,
      priority: c.priority,
      createdAt: c.createdAt,
      resolvedAt: c.resolvedAt,
      resolutionTime: c.resolvedAt
        ? Math.round((c.resolvedAt - c.createdAt) / (1000 * 60 * 60 * 24))
        : null,
      escalationLevel: c.escalationLevel,
    }));
  }

  async getStatistics(district, state) {
    const matchStage = {};
    if (district) matchStage['location.district'] = district;
    if (state) matchStage['location.state'] = state;

    const stats = await Complaint.aggregate([
      { $match: matchStage },
      {
        $facet: {
          total: [{ $count: 'count' }],
          byCategory: [
            { $group: { _id: '$category', count: { $sum: 1 } } },
          ],
          byStatus: [
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],
          byPriority: [
            { $group: { _id: '$priority', count: { $sum: 1 } } },
          ],
          avgResolutionTime: [
            { $match: { status: 'resolved', resolvedAt: { $exists: true } } },
            {
              $project: {
                resolutionTime: {
                  $divide: [
                    { $subtract: ['$resolvedAt', '$createdAt'] },
                    1000 * 60 * 60 * 24,
                  ],
                },
              },
            },
            { $group: { _id: null, avg: { $avg: '$resolutionTime' } } },
          ],
          monthlyTrend: [
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
          ],
        },
      },
    ]);

    return {
      total: stats[0].total[0]?.count || 0,
      byCategory: stats[0].byCategory,
      byStatus: stats[0].byStatus,
      byPriority: stats[0].byPriority,
      avgResolutionTime: Math.round(stats[0].avgResolutionTime[0]?.avg || 0),
      monthlyTrend: stats[0].monthlyTrend,
    };
  }

  async exportData(format = 'json', filters = {}) {
    const data = await this.getAnonymizedData(filters);

    if (format === 'csv') {
      return this.convertToCSV(data);
    }

    return data;
  }

  convertToCSV(data) {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const rows = data.map((row) =>
      headers.map((header) => JSON.stringify(row[header] ?? '')).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
  }
}

module.exports = new OpenDataService();
