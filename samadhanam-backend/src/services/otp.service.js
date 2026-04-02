const { getRedis } = require('../config/redis');

const OTP_EXPIRY = 300; // 5 minutes
const OTP_LENGTH = 6;
const MAX_OTP_ATTEMPTS = 3;

class OtpService {
  generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async storeOtp(phone, otp) {
    const redis = getRedis();
    const key = `otp:${phone}`;
    const attemptsKey = `otp_attempts:${phone}`;

    await redis.set(key, otp, 'EX', OTP_EXPIRY);
    await redis.set(attemptsKey, '0', 'EX', OTP_EXPIRY);
  }

  async verifyOtp(phone, otp) {
    const redis = getRedis();
    const key = `otp:${phone}`;
    const attemptsKey = `otp_attempts:${phone}`;

    const storedOtp = await redis.get(key);
    const attempts = parseInt(await redis.get(attemptsKey) || '0');

    if (attempts >= MAX_OTP_ATTEMPTS) {
      await redis.del(key);
      await redis.del(attemptsKey);
      return { success: false, message: 'Too many attempts. Please request a new OTP.' };
    }

    if (!storedOtp) {
      return { success: false, message: 'OTP expired or not found. Please request a new OTP.' };
    }

    if (storedOtp !== otp) {
      await redis.incr(attemptsKey);
      const remainingAttempts = MAX_OTP_ATTEMPTS - attempts - 1;
      return { 
        success: false, 
        message: `Invalid OTP. ${remainingAttempts} attempts remaining.` 
      };
    }

    await redis.del(key);
    await redis.del(attemptsKey);
    return { success: true, message: 'OTP verified successfully.' };
  }

  async getStoredOtp(phone) {
    const redis = getRedis();
    return await redis.get(`otp:${phone}`);
  }

  async sendOtp(phone, otp) {
    const message = `Your SAMADHANAM OTP is: ${otp}. This code is valid for 5 minutes. Do not share it with anyone.`;
    
    console.log(`[OTP Service] Sending OTP ${otp} to ${phone}`);
    
    return {
      success: true,
      message: 'OTP sent successfully',
      otp: process.env.NODE_ENV === 'development' ? otp : null,
    };
  }
}

module.exports = new OtpService();
