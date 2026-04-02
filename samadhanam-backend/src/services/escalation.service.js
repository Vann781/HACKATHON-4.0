const Complaint = require('../models/Complaint');
const EscalationLog = require('../models/EscalationLog');
const User = require('../models/User');
const SlaConfig = require('../models/SlaConfig');
const notificationService = require('./notification.service');

const ESCALATION_LEVELS = {
  0: { name: 'Field Official', role: 'field_official' },
  1: { name: 'District Authority', role: 'district' },
  2: { name: 'State Authority', role: 'state' },
  3: { name: 'National Authority', role: 'admin' },
};

class EscalationService {
  async checkAndEscalate(complaintId) {
    try {
      const complaint = await Complaint.findById(complaintId);
      
      if (!complaint) {
        console.log(`Complaint ${complaintId} not found`);
        return;
      }

      if (complaint.status === 'resolved' || complaint.status === 'rejected') {
        return;
      }

      if (complaint.escalationLevel >= 3) {
        return;
      }

      const now = new Date();
      if (complaint.slaDeadline > now) {
        return;
      }

      await this.escalateComplaint(complaint, 'sla_breach');
    } catch (error) {
      console.error('Escalation check error:', error);
    }
  }

  async escalateComplaint(complaint, reason, notes = '') {
    const currentLevel = complaint.escalationLevel;
    const newLevel = Math.min(currentLevel + 1, 3);

    const newAuthority = await this.findNextAuthority(complaint, newLevel);

    const escalationLog = await EscalationLog.create({
      complaintId: complaint._id,
      fromLevel: currentLevel,
      toLevel: newLevel,
      fromAuthority: complaint.assignedTo,
      toAuthority: newAuthority?._id,
      reason,
      notes,
    });

    const slaHours = await this.getSlaHours(complaint.category);
    const slaDeadline = new Date();
    slaDeadline.setHours(slaDeadline.getHours() + slaHours);

    await Complaint.findByIdAndUpdate(complaint._id, {
      escalationLevel: newLevel,
      escalationHistory: [
        ...complaint.escalationHistory,
        {
          level: newLevel,
          escalatedAt: new Date(),
          authority: newAuthority?._id,
        },
      ],
      status: newLevel >= 2 ? 'escalated' : 'submitted',
      assignedTo: newAuthority?._id,
      slaDeadline,
    });

    if (newAuthority) {
      await notificationService.sendAssignmentNotification(newAuthority._id, complaint);
    }

    await notificationService.sendEscalationNotification(
      complaint.reporterId,
      complaint,
      newLevel
    );

    return escalationLog;
  }

  async findNextAuthority(complaint, level) {
    const levelConfig = ESCALATION_LEVELS[level];
    
    const query = {
      role: levelConfig.role,
      isBanned: false,
    };

    if (level === 1) {
      query.district = complaint.location.district;
    } else if (level >= 2) {
      query.state = complaint.location.state;
    }

    const authority = await User.findOne(query).sort({ createdAt: 1 });
    return authority;
  }

  async getSlaHours(category) {
    const config = await SlaConfig.findOne({ category, isActive: true });
    return config?.slaHours || 72;
  }

  async getSlaDeadline(category, priority = 'medium') {
    const config = await SlaConfig.findOne({ category, isActive: true });
    let hours = config?.slaHours || 72;
    
    if (config?.priorityWeights?.[priority]) {
      hours = hours / config.priorityWeights[priority];
    }

    const deadline = new Date();
    deadline.setHours(deadline.getHours() + hours);
    return deadline;
  }

  async getEscalationHistory(complaintId) {
    const logs = await EscalationLog.find({ complaintId })
      .populate('fromAuthority', 'name role')
      .populate('toAuthority', 'name role')
      .sort({ escalatedAt: -1 });
    return logs;
  }

  async manualEscalate(complaintId, toLevel, reason, userId) {
    const complaint = await Complaint.findById(complaintId);
    
    if (!complaint) {
      throw new Error('Complaint not found');
    }

    const newAuthority = await this.findNextAuthority(complaint, toLevel);

    await EscalationLog.create({
      complaintId: complaint._id,
      fromLevel: complaint.escalationLevel,
      toLevel,
      fromAuthority: complaint.assignedTo,
      toAuthority: newAuthority?._id,
      reason: reason || 'manual',
    });

    await Complaint.findByIdAndUpdate(complaintId, {
      escalationLevel: toLevel,
      escalationHistory: [
        ...complaint.escalationHistory,
        {
          level: toLevel,
          escalatedAt: new Date(),
          authority: newAuthority?._id,
        },
      ],
      assignedTo: newAuthority?._id,
      status: 'escalated',
    });

    return { success: true };
  }
}

module.exports = new EscalationService();
