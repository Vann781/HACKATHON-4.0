const crypto = require('crypto');

const hashMedia = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

const compareHashes = (hash1, hash2) => {
  return crypto.timingSafeEqual(Buffer.from(hash1), Buffer.from(hash2));
};

const generateMediaFingerprint = (buffer, metadata = {}) => {
  const hash = hashMedia(buffer);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  
  return {
    hash,
    fingerprint: `${hash}-${timestamp}-${random}`,
    size: buffer.length,
    metadata,
  };
};

const checkDuplicateMedia = async (newHash, existingHashes) => {
  return existingHashes.some((existingHash) => {
    try {
      return compareHashes(newHash, existingHash);
    } catch {
      return false;
    }
  });
};

module.exports = {
  hashMedia,
  compareHashes,
  generateMediaFingerprint,
  checkDuplicateMedia,
};
