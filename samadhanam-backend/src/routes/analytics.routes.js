const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { protect, authorize, optionalAuth } = require('../middleware/auth.middleware');

router.get('/heatmap', optionalAuth, analyticsController.getHeatmap);
router.get('/district/:id', analyticsController.getDistrictAnalytics);
router.get('/trends', analyticsController.getTrends);
router.get('/predictions', analyticsController.getPredictions);
router.get('/stats', analyticsController.getOverallStats);
router.get('/export', analyticsController.exportData);

module.exports = router;
