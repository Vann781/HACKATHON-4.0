const fetch = require('node-fetch');
const { hashMedia } = require('../utils/hashMedia');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

class AIClassifierService {
  constructor() {
    this.timeout = 30000;
  }

  async classifyIssue(description, imageBuffers = []) {
    try {
      const formData = new FormData();
      formData.append('description', description);
      
      imageBuffers.forEach((buffer, index) => {
        const blob = new Blob([buffer]);
        formData.append(`image_${index}`, blob, `image_${index}.jpg`);
      });

      const response = await fetch(`${AI_SERVICE_URL}/classify`, {
        method: 'POST',
        body: formData,
        timeout: this.timeout,
      });

      if (!response.ok) {
        throw new Error(`AI service responded with status ${response.status}`);
      }

      const result = await response.json();
      return {
        category: result.category,
        subCategory: result.sub_category,
        confidence: result.confidence,
        priority: result.priority,
      };
    } catch (error) {
      console.error('AI Classification Error:', error);
      return this.getDefaultClassification();
    }
  }

  async verifyMedia(mediaBuffers) {
    try {
      const hashes = mediaBuffers.map((buffer) => hashMedia(buffer));

      const response = await fetch(`${AI_SERVICE_URL}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hashes }),
        timeout: this.timeout,
      });

      if (!response.ok) {
        throw new Error(`AI verification service responded with status ${response.status}`);
      }

      const result = await response.json();
      return {
        isAuthentic: result.is_authentic,
        isDuplicate: result.is_duplicate,
        confidence: result.confidence,
        flags: result.flags || [],
      };
    } catch (error) {
      console.error('AI Verification Error:', error);
      return {
        isAuthentic: true,
        isDuplicate: false,
        confidence: 0.5,
        flags: [],
      };
    }
  }

  async getPredictedHotspots(district, state, period = 'monthly') {
    try {
      const response = await fetch(
        `${AI_SERVICE_URL}/predict?district=${district}&state=${state}&period=${period}`,
        {
          method: 'GET',
          timeout: this.timeout,
        }
      );

      if (!response.ok) {
        throw new Error(`AI prediction service responded with status ${response.status}`);
      }

      const result = await response.json();
      return result.hotspots || [];
    } catch (error) {
      console.error('AI Prediction Error:', error);
      return [];
    }
  }

  getDefaultClassification() {
    return {
      category: 'other',
      subCategory: 'general',
      confidence: 0,
      priority: 'medium',
    };
  }

  async translateText(text, targetLang = 'en') {
    try {
      const response = await fetch(`${AI_SERVICE_URL}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, target_lang: targetLang }),
        timeout: this.timeout,
      });

      if (!response.ok) {
        throw new Error(`AI translation service responded with status ${response.status}`);
      }

      const result = await response.json();
      return result.translated_text;
    } catch (error) {
      console.error('AI Translation Error:', error);
      return text;
    }
  }
}

module.exports = new AIClassifierService();
