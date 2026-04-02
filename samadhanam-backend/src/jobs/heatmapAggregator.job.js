const cron = require('node-cron');
const heatmapService = require('../services/heatmap.service');
const logger = require('../utils/logger');

const startHeatmapAggregator = () => {
  cron.schedule('0 0 * * *', async () => {
    logger.info('Running heatmap aggregator job...');

    try {
      await heatmapService.aggregateData('monthly');
      logger.info('Heatmap aggregation completed');
    } catch (error) {
      logger.error('Heatmap aggregator job error:', error);
    }
  });

  console.log('Heatmap Aggregator Job started - runs daily at midnight');
};

module.exports = { startHeatmapAggregator };
