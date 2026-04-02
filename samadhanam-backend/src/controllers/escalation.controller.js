const escalationService = require('../services/escalation.service');
const EscalationLog = require('../models/EscalationLog');
const Complaint = require('../models/Complaint');

exports.escalateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, notes } = req.body;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (complaint.escalationLevel >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Complaint already at highest escalation level',
      });
    }

    const escalation = await escalationService.escalateComplaint(
      complaint,
      reason || 'manual',
      notes
    );

    res.status(200).json({
      success: true,
      message: 'Complaint escalated successfully',
      data: escalation,
    });
  } catch (error) {
    console.error('Escalation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to escalate complaint',
    });
  }
};

exports.getEscalationHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const history = await escalationService.getEscalationHistory(id);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Get escalation history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get escalation history',
    });
  }
};

exports.manualEscalate = async (req, res) => {
  try {
    const { id } = req.params;
    const { toLevel, reason, notes } = req.body;

    const complaint = await Complaint.findById(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    if (toLevel <= complaint.escalationLevel) {
      return res.status(400).json({
        success: false,
        message: 'Cannot escalate to same or lower level',
      });
    }

    await escalationService.manualEscalate(id, toLevel, reason || 'manual', req.user._id);

    const updatedComplaint = await Complaint.findById(id)
      .populate('escalationHistory.authority', 'name role');

    res.status(200).json({
      success: true,
      message: 'Complaint escalated successfully',
      data: updatedComplaint,
    });
  } catch (error) {
    console.error('Manual escalation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to escalate complaint',
    });
  }
};

exports.getAllEscalations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const query = {};

    if (req.user.role === 'field_official') {
      query.fromAuthority = req.user._id;
    } else if (req.user.role === 'district') {
      query.toLevel = 1;
    } else if (req.user.role === 'state') {
      query.toLevel = 2;
    }

    const escalations = await EscalationLog.find(query)
      .populate('complaintId', 'complaintId category status location')
      .populate('fromAuthority', 'name role')
      .populate('toAuthority', 'name role')
      .sort({ escalatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await EscalationLog.countDocuments(query);

    res.status(200).json({
      success: true,
      data: escalations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all escalations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get escalations',
    });
  }
};
