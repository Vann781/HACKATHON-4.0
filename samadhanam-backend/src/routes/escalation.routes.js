const express = require('express');
const router = express.Router();
const escalationController = require('../controllers/escalation.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/:id', protect, authorize('district', 'state', 'admin'), escalationController.escalateComplaint);
router.get('/:id/history', protect, escalationController.getEscalationHistory);
router.patch('/:id', protect, authorize('district', 'state', 'admin'), escalationController.manualEscalate);
router.get('/', protect, authorize('district', 'state', 'admin'), escalationController.getAllEscalations);

module.exports = router;
