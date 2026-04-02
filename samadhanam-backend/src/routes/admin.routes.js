const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/users', adminController.getUsers);
router.patch('/users/:id', adminController.updateUser);
router.patch('/users/:id/ban', adminController.banUser);
router.put('/sla', adminController.updateSlaConfig);
router.get('/sla', adminController.getSlaConfigs);
router.get('/stats', adminController.getPlatformStats);

module.exports = router;
