const express = require('express');
const router = express.Router();
const openDataController = require('../controllers/analytics.controller');

router.get('/complaints', openDataController.exportData);
router.get('/stats', openDataController.getOverallStats);

module.exports = router;
