const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  async createNotification(userId, data) {
    try {
      const notification = await Notification.create({
        userId,
        ...data,
        sentAt: new Date(),
      });
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      return null;
    }
  }

  async sendStatusUpdate(userId, complaint, newStatus) {
    const statusMessages = {
      submitted: 'Your complaint has been submitted successfully.',
      under_review: 'Your complaint is now under review.',
      assigned: 'Your complaint has been assigned to an official.',
      in_progress: 'Work on your complaint has started.',
      resolved: 'Your complaint has been resolved!',
      escalated: 'Your complaint has been escalated due to delay.',
      rejected: 'Your complaint has been rejected.',
    };

    return this.createNotification(userId, {
      complaintId: complaint._id,
      type: 'status_update',
      title: `Complaint ${complaint.complaintId} - Status Update`,
      body: statusMessages[newStatus] || `Status changed to ${newStatus}`,
      channel: 'in_app',
    });
  }

  async sendEscalationNotification(userId, complaint, toLevel) {
    const levelNames = ['Field Official', 'District Authority', 'State Authority', 'National Authority'];
    
    return this.createNotification(userId, {
      complaintId: complaint._id,
      type: 'escalation',
      title: `Complaint ${complaint.complaintId} Escalated`,
      body: `Your complaint has been escalated to ${levelNames[toLevel]} due to SLA breach.`,
      channel: 'in_app',
    });
  }

  async sendAssignmentNotification(userId, complaint) {
    return this.createNotification(userId, {
      complaintId: complaint._id,
      type: 'assignment',
      title: 'New Complaint Assigned',
      body: `You have been assigned complaint ${complaint.complaintId}. Please review and take action.`,
      channel: 'in_app',
    });
  }

  async sendProactiveAlert(userId, alertData) {
    return this.createNotification(userId, {
      type: 'proactive_alert',
      title: alertData.title || 'Proactive Alert',
      body: alertData.body,
      channel: 'in_app',
      data: alertData.data,
    });
  }

  async sendPushNotification(fcmToken, notification) {
    console.log(`[Push Notification] Sending to ${fcmToken}:`, notification.title);
    return { success: true };
  }

  async sendEmail(email, subject, body) {
    console.log(`[Email] Sending to ${email}:`, subject);
    return { success: true };
  }

  async sendSms(phone, message) {
    console.log(`[SMS] Sending to ${phone}:`, message);
    return { success: true };
  }

  async getUserNotifications(userId, page = 1, limit = 20) {
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Notification.countDocuments({ userId });

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    return notification;
  }

  async markAllAsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
    return { success: true };
  }

  async getUnreadCount(userId) {
    return Notification.countDocuments({ userId, isRead: false });
  }
}

module.exports = new NotificationService();
