const heatmapService = require('../services/heatmap.service');
const aiClassifierService = require('../services/aiClassifier.service');
const openDataService = require('../services/openData.service');
const Complaint = require('../models/Complaint');

exports.getHeatmap = async (req, res) => {
  try {
    const { district, state, category, period } = req.query;

    const data = await heatmapService.getHeatmapData({
      district,
      state,
      category,
      period,
    });

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Get heatmap error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get heatmap data',
    });
  }
};

exports.getDistrictAnalytics = async (req, res) => {
  try {
    const { id } = req.params;

    const stats = await openDataService.getStatistics(id);

    const recentComplaints = await Complaint.find({ 'location.district': id })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('-reporterId -mediaUrls -mediaHashes');

    res.status(200).json({
      success: true,
      data: {
        ...stats,
        recentComplaints,
      },
    });
  } catch (error) {
    console.error('Get district analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get district analytics',
    });
  }
};

exports.getTrends = async (req, res) => {
  try {
    const { category, state, period } = req.query;

    const trends = await heatmapService.getTrends(category, state, period);

    res.status(200).json({
      success: true,
      data: trends,
    });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get trends',
    });
  }
};

exports.getPredictions = async (req, res) => {
  try {
    const { district, state, period } = req.query;

    if (!district || !state) {
      return res.status(400).json({
        success: false,
        message: 'District and state are required',
      });
    }

    const hotspots = await aiClassifierService.getPredictedHotspots(district, state, period);

    res.status(200).json({
      success: true,
      data: hotspots,
    });
  } catch (error) {
    console.error('Get predictions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get predictions',
    });
  }
};

exports.getOverallStats = async (req, res) => {
  try {
    const stats = await openDataService.getStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get overall stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get overall stats',
    });
  }
};

exports.exportData = async (req, res) => {
  try {
    const { format, district, state, category, fromDate, toDate } = req.query;

    const data = await openDataService.exportData(format || 'json', {
      district,
      state,
      category,
      fromDate,
      toDate,
    });

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=samadhanam_data.csv');
      return res.send(data);
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export data',
    });
  }
};
