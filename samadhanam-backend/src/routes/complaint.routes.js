const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaint.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const { complaintLimiter } = require('../middleware/rateLimiter');

router.post('/', protect, complaintLimiter, upload.array('media', 5), complaintController.submitComplaint);

router.get('/my', protect, complaintController.getMyComplaints);

router.get('/dashboard', protect, authorize('field_official', 'district', 'state', 'admin'), complaintController.getDashboardComplaints);

router.get('/:id', complaintController.getComplaintById);

router.patch('/:id/status', protect, authorize('field_official', 'district', 'state', 'admin'), complaintController.updateComplaintStatus);

router.patch('/:id/assign', protect, authorize('district', 'state', 'admin'), complaintController.assignComplaint);

module.exports = router;
