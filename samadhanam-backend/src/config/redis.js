const Redis = require('ioredis');

let redis;

const connectRedis = () => {
  redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  redis.on('connect', () => {
    console.log('Redis Connected');
  });

  redis.on('error', (err) => {
    console.error('Redis Error:', err);
  });
};

const getRedis = () => {
  if (!redis) {
    connectRedis();
  }
  return redis;
};

module.exports = { connectRedis, getRedis };
