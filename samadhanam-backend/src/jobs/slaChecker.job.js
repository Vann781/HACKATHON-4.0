const cron = require('node-cron');
const Complaint = require('../models/Complaint');
const escalationService = require('../services/escalation.service');
const notificationService = require('../services/notification.service');
const logger = require('../utils/logger');

const startSlaChecker = () => {
  cron.schedule('*/15 * * * *', async () => {
    logger.info('Running SLA checker job...');

    try {
      const now = new Date();
      
      const overdueComplaints = await Complaint.find({
        status: { $nin: ['resolved', 'rejected'] },
        slaDeadline: { $lt: now },
      });

      logger.info(`Found ${overdueComplaints.length} overdue complaints`);

      for (const complaint of overdueComplaints) {
        await escalationService.checkAndEscalate(complaint._id);
      }

      const approachingDeadlines = await Complaint.find({
        status: { $nin: ['resolved', 'rejected'] },
        slaDeadline: {
          $gte: now,
          $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        },
      });

      for (const complaint of approachingDeadlines) {
        if (complaint.assignedTo) {
          await notificationService.sendProactiveAlert(complaint.assignedTo, {
            title: 'Complaint Deadline Approaching',
            body: `Complaint ${complaint.complaintId} is approaching its SLA deadline. Please take action.`,
            data: { complaintId: complaint._id },
          });
        }
      }

      logger.info('SLA checker job completed');
    } catch (error) {
      logger.error('SLA checker job error:', error);
    }
  });

  console.log('SLA Checker Job started - runs every 15 minutes');
};

module.exports = { startSlaChecker };
