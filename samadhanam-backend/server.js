require('dotenv').config();
require('./src/config/env');

const app = require('./src/app');
const connectDB = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const { startSlaChecker } = require('./src/jobs/slaChecker.job');
const { startHeatmapAggregator } = require('./src/jobs/heatmapAggregator.job');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    
    try {
      connectRedis();
    } catch (error) {
      console.warn('Redis connection failed, continuing without Redis:', error.message);
    }

    startSlaChecker();
    startHeatmapAggregator();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer();
