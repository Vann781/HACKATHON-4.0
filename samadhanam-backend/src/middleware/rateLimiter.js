const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes.',
  },
});

const complaintLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 complaints per minute
  message: {
    success: false,
    message: 'Too many complaints submitted, please slow down.',
  },
});

module.exports = { limiter, authLimiter, complaintLimiter };
